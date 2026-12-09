'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

const DAY_MS = 24 * 60 * 60 * 1000

export async function claimSpot(formData: FormData) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const spotId = formData.get('spot_id') as string
    const licensePlate = (formData.get('license_plate') as string).trim().toUpperCase()
    const startDate = formData.get('start_date') as string // "2026-12-09"
    const endDate = formData.get('end_date') as string

    const back = `/spots/${spotId}/claim`
    const fail = (msg: string) => redirect(`${back}?error=` + encodeURIComponent(msg))

    if (!licensePlate) fail('Enter your license plate')

    // Today in local (Eastern) time; toISOString() is UTC and rolls over at 7pm
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
    if (startDate < today) fail('Start date cannot be in the past')
    if (endDate < startDate) fail('End date must be on or after start date')

    // Look up the spot (RLS only returns it if it's active, or yours)
    const { data: spot } = await supabase
        .from('spots')
        .select('price_per_day, spot_status, owner_id')
        .eq('spot_id', spotId)
        .single()

    if (!spot || spot.spot_status !== 'active') fail('This spot is not available')
    if (spot!.owner_id === user.id) fail('You cannot claim your own spot')

    // Inclusive days: Dec 9 to Dec 9 = 1 day
    const days = (Date.parse(endDate) - Date.parse(startDate)) / DAY_MS + 1
    // Round to cents: 7 days at 8.15 is 57.050000000000004 in floating point
    const totalPrice = Math.round(days * Number(spot!.price_per_day) * 100) / 100

    const { error } = await supabase.from('claims').insert({
        spot_id: spotId,
        driver_id: user.id,
        license_plate: licensePlate,
        start_date: startDate,
        end_date: endDate,
        total_price: totalPrice,
    })

    if (error) {
        if (error.code === '23P01') fail('Someone already has this spot for those dates')
        fail(error.message)
    }

    redirect(`${back}?success=1&total=${totalPrice}`)
}


export async function markPaid(formData: FormData) {
    const supabase = await createClient()
    const claimId = formData.get('claim_id') as string

    const { data, error } = await supabase
        .from('claims')
        .update({ paid: true })
        .eq('claim_id', claimId)
        .select('claim_id')

    if (error || !data?.length) {
        redirect('/dashboard?error=' + encodeURIComponent(error?.message ?? 'Could not update that claim'))
    }

    revalidatePath('/dashboard')
}