// lib/queries.ts
import { createClient } from '@/lib/supabase/server'

// Map: all active spots
export async function getActiveSpots() {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('spots')
        .select('spot_id, latitude, longitude, price_per_day, spot_description')
        .eq('spot_status', 'active')

    if (error) throw error
    return data
}

// Claim page: one spot, including the Venmo handle
export async function getSpot(spotId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('spots')
        .select('spot_id, latitude, longitude, price_per_day, venmo_handle, spot_description, spot_status')
        .eq('spot_id', spotId)
        .maybeSingle()

    if (error) throw error
    return data
}

// Dashboard: my spots, each with its claims
export async function getMySpotsWithClaims() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()
    if (!user) return []

    const { data, error } = await supabase
        .from('spots')
        .select(`
        spot_id, spot_description, price_per_day, spot_status, latitude, longitude,
        claims ( claim_id, license_plate, start_date, end_date, total_price, paid )
        `)
        .eq('owner_id', user.id)
        .neq('spot_status', 'removed')
        .order('created_at', { ascending: false })

    if (error) throw error
    return data
}