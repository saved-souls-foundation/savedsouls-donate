import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendSponsorConfirmationMail } from "@/lib/sponsorConfirmationMail";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      animalId,
      animalName,
      animalType,
      donorName,
      donorEmail,
      message,
      locale,
      animalImage,
    } = body;

    if (!animalId || !animalName || !animalType ||
        !donorName || !donorEmail) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const email = String(donorEmail).trim().toLowerCase();
    const name = String(donorName).trim();
    const animal = String(animalName).trim();
    const looksLikeLink = /https?:|www\.|[<>]/i;
    if (
      !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) || email.length > 200 ||
      !name || name.length > 80 || looksLikeLink.test(name) ||
      !animal || animal.length > 60 || looksLikeLink.test(animal) ||
      !/^[\w-]{1,64}$/.test(String(animalId))
    ) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const supabase = createAdminClient();
    // Hooguit 3 bevestigingen per adres per dag en 40 per uur in totaal, tegen mailbommen.
    const dayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const hourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
    const [perAddress, total] = await Promise.all([
      supabase.from("sponsor_leads").select("id", { count: "exact", head: true }).eq("donor_email", email).gte("created_at", dayAgo),
      supabase.from("sponsor_leads").select("id", { count: "exact", head: true }).gte("created_at", hourAgo),
    ]);
    if ((perAddress.count ?? 0) >= 3 || (total.count ?? 0) >= 40) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const { error } = await supabase
      .from("sponsor_leads")
      .insert({
        animal_id: animalId,
        animal_name: animalName,
        animal_type: animalType,
        donor_name: donorName.trim(),
        donor_email: donorEmail.trim().toLowerCase(),
        message: (typeof message === "string" ? message.trim().slice(0, 500) : "") || null,
        locale: locale || "nl",
      });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Database error" },
        { status: 500 }
      );
    }

    const mailRes = await sendSponsorConfirmationMail({
      to: donorEmail.trim().toLowerCase(),
      donorName: donorName.trim(),
      animalName: animalName.trim(),
      animalType: animalType === "cat" ? "cat" : "dog",
      animalId: String(animalId),
      animalImageUrl:
        typeof animalImage === "string" &&
        /^(\/(?!\/)|https:\/\/(www\.savedsouls-foundation\.org|db\.savedsouls-foundation\.org|oaeoowdeimccmevmjocv\.supabase\.co)\/)/.test(animalImage.trim())
          ? animalImage.trim()
          : null,
      locale: typeof locale === "string" ? locale : "nl",
    });
    if (!mailRes.success) {
      console.error("[sponsor-lead] confirmation mail error:", mailRes.error);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("sponsor-lead error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
