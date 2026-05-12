// app/api/categories/route.js
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Category from "@/models/Category";
export async function GET() {
    await connectDB();
    try {
        const categories = await Category.find({}).sort({ name: 1 });
        return NextResponse.json({ success: true, categories });
    } catch (err) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

export async function POST(req) {
    await connectDB();
    try {
        const body = await req.json();
        const { name, slug, description, color } = body;

        if (!name || !slug) {
            return NextResponse.json({ success: false, error: "Name and slug required" }, { status: 400 });
        }

        const category = await Category.create({ name, slug, description, color });
        return NextResponse.json({ success: true, category }, { status: 201 });
    } catch (err) {
        // Duplicate key error
        if (err.code === 11000) {
            return NextResponse.json({ success: false, error: "Category already exists" }, { status: 409 });
        }
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}