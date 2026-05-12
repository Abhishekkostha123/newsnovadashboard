import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Post from "@/models/Post";

/**
 * GET /api/posts/:id
 * Get a single post by ID
 */
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const post = await Post.findById(id).lean();
    if (!post) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, post });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/posts/:id
 * Update a post
 */
export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    // Sirf model ke valid fields nikalo
    const {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      imageType,
      tags,
      language,
      published,
      category,
    } = body;

    // Update object banao
    const updateData = {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      tags,
      language,
      published,
    };

    // Category sirf tab add karo jab valid ho
    if (category && category.trim() !== "") {
      updateData.category = category;
    }

    // imageType sirf tab add karo jab ho
    if (imageType) {
      updateData.imageType = imageType;
    }

    const post = await Post.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!post) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, post });
  } catch (error) {
    console.error("PUT /api/posts error:", error); // terminal mein exact error dikhega
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/posts/:id
 * Delete a post
 */
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const post = await Post.findByIdAndDelete(id);

    if (!post) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Post deleted" });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
