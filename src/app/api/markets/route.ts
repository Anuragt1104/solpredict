import { NextRequest, NextResponse } from "next/server";
import { getEvents, getEvent, getTags, searchEvents } from "@/lib/dflow/metadata";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  try {
    if (type === "tags") {
      const tags = await getTags();
      return NextResponse.json({ tags });
    }

    if (type === "event") {
      const ticker = searchParams.get("ticker");
      if (!ticker) return NextResponse.json({ error: "Missing ticker" }, { status: 400 });
      const event = await getEvent(ticker);
      return NextResponse.json(event);
    }

    // Default: fetch events list
    const tag = searchParams.get("tag") || undefined;
    const search = searchParams.get("search") || undefined;
    const sort = searchParams.get("sort") || undefined;

    if (search) {
      const results = await searchEvents(search);
      return NextResponse.json(results);
    }

    const results = await getEvents({
      status: "active",
      tags: tag,
      limit: 50,
    });

    // Client-side sort
    let events = results.events || [];
    if (sort === "newest") {
      events.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === "closing") {
      events.sort(
        (a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime()
      );
    } else {
      // Default: sort by volume
      events.sort((a, b) => (b.volume || 0) - (a.volume || 0));
    }

    return NextResponse.json({ events });
  } catch (err) {
    console.error("Markets API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch markets" },
      { status: 500 }
    );
  }
}
