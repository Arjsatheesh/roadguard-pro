import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface GeocodePlace {
  place_id: number | string;
  display_name: string;
  lat: string;
  lon: string;
}

const INDIA_LOCAL_GAZETTEER: GeocodePlace[] = [
  {
    place_id: "loc_tvm",
    display_name: "Thiruvananthapuram (Trivandrum), Kerala, India",
    lat: "8.5241",
    lon: "76.9366",
  },
  {
    place_id: "loc_kowdiar",
    display_name: "Kowdiar, Thiruvananthapuram, Kerala, India",
    lat: "8.5262",
    lon: "76.9606",
  },
  {
    place_id: "loc_kazhakootam",
    display_name: "Kazhakootam & Technopark, Thiruvananthapuram, Kerala, India",
    lat: "8.5679",
    lon: "76.8736",
  },
  {
    place_id: "loc_pattom",
    display_name: "Pattom, Thiruvananthapuram, Kerala, India",
    lat: "8.5218",
    lon: "76.9426",
  },
  {
    place_id: "loc_kovalam",
    display_name: "Kovalam, Thiruvananthapuram, Kerala, India",
    lat: "8.3988",
    lon: "76.9782",
  },
  {
    place_id: "loc_varkala",
    display_name: "Varkala, Thiruvananthapuram District, Kerala, India",
    lat: "8.7379",
    lon: "76.7163",
  },
  {
    place_id: "loc_kochi",
    display_name: "Kochi (Ernakulam), Kerala, India",
    lat: "9.9312",
    lon: "76.2673",
  },
  {
    place_id: "loc_edappally",
    display_name: "Edappally, Kochi, Kerala, India",
    lat: "10.0261",
    lon: "76.3125",
  },
  {
    place_id: "loc_kakkanad",
    display_name: "Kakkanad (Infopark), Kochi, Kerala, India",
    lat: "10.0159",
    lon: "76.3419",
  },
  {
    place_id: "loc_kozhikode",
    display_name: "Kozhikode (Calicut), Kerala, India",
    lat: "11.2588",
    lon: "75.7804",
  },
  {
    place_id: "loc_thrissur",
    display_name: "Thrissur, Kerala, India",
    lat: "10.5276",
    lon: "76.2144",
  },
  {
    place_id: "loc_kollam",
    display_name: "Kollam, Kerala, India",
    lat: "8.8932",
    lon: "76.6141",
  },
  {
    place_id: "loc_alappuzha",
    display_name: "Alappuzha (Alleppey), Kerala, India",
    lat: "9.4981",
    lon: "76.3388",
  },
  {
    place_id: "loc_kottayam",
    display_name: "Kottayam, Kerala, India",
    lat: "9.5916",
    lon: "76.5222",
  },
  {
    place_id: "loc_kannur",
    display_name: "Kannur, Kerala, India",
    lat: "11.8745",
    lon: "75.3704",
  },
  {
    place_id: "loc_palakkad",
    display_name: "Palakkad, Kerala, India",
    lat: "10.7867",
    lon: "76.6548",
  },
  {
    place_id: "loc_mumbai",
    display_name: "Mumbai, Maharashtra, India",
    lat: "19.0760",
    lon: "72.8777",
  },
  {
    place_id: "loc_andheri",
    display_name: "Andheri East, Mumbai, Maharashtra, India",
    lat: "19.1136",
    lon: "72.8697",
  },
  {
    place_id: "loc_bengaluru",
    display_name: "Bengaluru, Karnataka, India",
    lat: "12.9716",
    lon: "77.5946",
  },
  {
    place_id: "loc_delhi",
    display_name: "New Delhi, Delhi NCR, India",
    lat: "28.6139",
    lon: "77.2090",
  },
  {
    place_id: "loc_gurugram",
    display_name: "Gurugram, Haryana, India",
    lat: "28.4595",
    lon: "77.0266",
  },
  {
    place_id: "loc_pune",
    display_name: "Pune, Maharashtra, India",
    lat: "18.5204",
    lon: "73.8567",
  },
  {
    place_id: "loc_hyderabad",
    display_name: "Hyderabad, Telangana, India",
    lat: "17.3850",
    lon: "78.4867",
  },
  {
    place_id: "loc_chennai",
    display_name: "Chennai, Tamil Nadu, India",
    lat: "13.0827",
    lon: "80.2707",
  },
];

function matchLocalGazetteer(query: string): GeocodePlace[] {
  const tokens = query
    .toLowerCase()
    .split(/[\s,]+/)
    .filter((t) => t.length >= 2);

  if (tokens.length === 0) return [];

  return INDIA_LOCAL_GAZETTEER.filter((place) => {
    const name = place.display_name.toLowerCase();
    return tokens.some((tok) => name.includes(tok));
  }).slice(0, 5);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const localMatches = matchLocalGazetteer(q);

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=5&q=${encodeURIComponent(
      q
    )}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "RoadGuardPro/1.0 (https://roadguard.in)",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });

    if (res.ok) {
      const remote = (await res.json()) as GeocodePlace[];
      if (Array.isArray(remote) && remote.length > 0) {
        return NextResponse.json({ results: remote, source: "nominatim" });
      }
    }
  } catch {
    // Fall back gracefully to local gazetteer below
  }

  return NextResponse.json({
    results: localMatches,
    source: "local-gazetteer",
  });
}
