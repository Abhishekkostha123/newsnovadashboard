import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";

/**
 * GET /api/posts/stats
 * Get dashboard stats
 */
export async function GET() {
  try {
    console.log("MONGODB_URI exists:", !!process.env.MONGODB_URI);

    await connectDB();

    const [total, published, pending] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ published: true }),
      Post.countDocuments({ published: false }),
    ]);

    return NextResponse.json({
      success: true,
      stats: { total, published, pending },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
