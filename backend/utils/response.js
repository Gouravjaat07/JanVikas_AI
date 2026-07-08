import { NextResponse } from 'next/server'

export const json = (data, status = 200) => NextResponse.json(data, { status })
export const err = (msg, status = 500, extra = {}) => NextResponse.json({ error: msg, ...extra }, { status })
