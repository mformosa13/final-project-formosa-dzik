'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'


export async function createSpot(formData: FormData) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const latitude = Number(formData.get('latitude'))
    const longitude = Number(formData.get('longitude'))
    const pricePerDay = Number(formData.get('price_per_day'))
    const venmoHandle = (formData.get('venmo_handle') as string).replace(/^@/, '')
    const description = (formData.get('spot_description') as string) || null

    if (!latitude || !longitude) {
        redirect('/spots/new?error=' + encodeURIComponent('Drop a pin on the map first'))
    }

    const { error } = await supabase.from('spots').insert({
        owner_id: user.id,
        latitude,
        longitude,
        price_per_day: pricePerDay,
        venmo_handle: venmoHandle,
        spot_description: description,
    })

    if (error) {
        redirect('/spots/new?error=' + encodeURIComponent(error.message))
    }

    redirect('/dashboard')
}


const STATUSES = ['active', 'paused', 'removed']

export async function setSpotStatus(formData: FormData) {
    const supabase = await createClient()
    const spotId = formData.get('spot_id') as string
    const status = formData.get('status') as string

    if (!STATUSES.includes(status)) {
        redirect('/dashboard?error=' + encodeURIComponent('Invalid status'))
    }

    const { data, error } = await supabase
        .from('spots')
        .update({ spot_status: status })
        .eq('spot_id', spotId)
        .select('spot_id')

    if (error || !data?.length) {
        redirect('/dashboard?error=' + encodeURIComponent(error?.message ?? 'Could not update that spot'))
    }

    revalidatePath('/dashboard')
}