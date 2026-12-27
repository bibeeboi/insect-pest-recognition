from __future__ import annotations

DISCLAIMER = (
    "Rekomendasi umum berbasis kelompok hama. Konsultasikan dengan penyuluh "
    "pertanian setempat sebelum melakukan pengendalian kimia."
)

GUIDANCE_RULES: list[dict[str, object]] = [
    {
        "category": "Ulat & Penggerek",
        "keywords": (
            "borer",
            "caterpillar",
            "worm",
            "cutworm",
            "armyworm",
            "army worm",
            "budworm",
            "stemfly",
            "maggot",
            "grub",
            "sawfly",
            "litura",
            "larva",
            "roller",
        ),
        "summary": (
            "Hama ini merusak daun, batang, atau buah pada fase larva. "
            "Pengendalian paling efektif dilakukan saat larva masih muda."
        ),
        "steps": [
            "Lakukan pengamatan berkala pada daun, batang, dan titik tumbuh untuk menemukan telur, larva, atau lubang gerekan.",
            "Buang dan musnahkan bagian tanaman yang terserang berat agar populasi tidak menyebar.",
            "Pasang perangkap feromon atau perangkap cahaya untuk memantau ngengat dewasa.",
            "Aplikasikan biopestisida seperti Bacillus thuringiensis saat larva masih muda, atau insektisida terdaftar bila serangan melewati ambang ekonomi.",
        ],
    },
    {
        "category": "Kutu & Serangga Bersisik",
        "keywords": (
            "scale",
            "mealybug",
            "cerya",
            "icerya",
            "unaspis",
            "ceroplastes",
            "chrysomphalus",
            "parlatoria",
            "nipaecoccus",
            "pseudococcus",
            "aleurocanthus",
            "trialeurodes",
        ),
        "summary": (
            "Kutu dan serangga bersisik menempel pada daun, batang, atau buah "
            "dan menghisap cairan tanaman. Serangan berat membuat tanaman kerdil."
        ),
        "steps": [
            "Pangkas bagian yang terserang berat dan perbaiki sirkulasi udara kanopi.",
            "Gunakan minyak hortikultura atau sabun insektisida untuk melapisi tubuh serangga bersisik.",
            "Lestarikan predator seperti ladybird dan parasitoid di sekitar pertanaman.",
            "Aplikasikan insektisida sistemik terdaftar bila infestasi sudah meluas.",
        ],
    },
    {
        "category": "Wereng, Kutu Daun & Thrips",
        "keywords": (
            "hopper",
            "aphid",
            "whitefly",
            "thrips",
            "plant bug",
            "bug",
            "psyllid",
            "leafhopper",
            "toxoptera",
            "aphis",
            "cicadella",
            "cicadellidae",
            "miridae",
        ),
        "summary": (
            "Serangga penghisap menyerang cairan tanaman dan dapat menularkan "
            "penyakit. Kendalikan sejak populasi masih rendah."
        ),
        "steps": [
            "Periksa bagian bawah daun secara rutin dan catat kepadatan populasi nimfa maupun imago.",
            "Pasang perangkap kuning lengket dan kurangi gulma inang di sekitar pertanaman.",
            "Hindari pemupukan nitrogen berlebih yang memicu pertumbuhan populasi penghisap.",
            "Lestarikan musuh alami seperti laba-laba, kepik predator, dan parasitoid; gunakan insektisida selektif hanya bila populasi melampaui ambang kendali.",
        ],
    },
    {
        "category": "Tungau",
        "keywords": (
            "mite",
            "spider",
            "panonchus",
            "phyllocoptes",
            "colomerus",
            "brevipoalpus",
            "polyphagotars",
            "penthaleus",
        ),
        "summary": (
            "Tungau menghisap cairan sel daun sehingga muncul bercak kuning atau "
            "perak. Populasi cepat meningkat pada kondisi kering."
        ),
        "steps": [
            "Periksa permukaan bawah daun dengan kaca pembesar untuk mendeteksi tungau, telur, atau jaring halus.",
            "Jaga kelembapan kanopi dan kurangi debu di sekitar tanaman.",
            "Bersihkan gulma dan sisa tanaman yang menjadi tempat berlindung.",
            "Gunakan akarisida yang sesuai atau minyak hortikultura bila populasi tinggi, dengan rotasi bahan aktif.",
        ],
    },
    {
        "category": "Kumbang & Kepik",
        "keywords": (
            "beetle",
            "weevil",
            "blister",
            "mole cricket",
            "cricket",
            "locustoidea",
            "lytta",
            "serica",
            "oides",
            "deporaus",
            "rhytidodera",
            "sternochetus",
            "xylotrechus",
        ),
        "summary": (
            "Kumbang dan kepik dapat merusak daun, akar, batang, atau buah. "
            "Sanitasi lahan membantu menekan siklus hidupnya."
        ),
        "steps": [
            "Lakukan pengamatan di sekitar pangkal batang, tanah, dan buah untuk menemukan kumbang dewasa atau larva.",
            "Kumpulkan dan musnahkan kumbang yang ditemukan secara manual, terutama pada lahan kecil.",
            "Terapkan pergiliran tanaman dan sanitasi sisa tanaman untuk memutus siklus hidup di tanah.",
            "Pasang perangkap atau gunakan insektisida terdaftar bila kerusakan meningkat.",
        ],
    },
    {
        "category": "Lalat Buah & Pengorok Daun",
        "keywords": (
            "fly",
            "flies",
            "midge",
            "bactrocera",
            "dacus",
            "tetradacus",
            "phyllocnistis",
            "dasineura",
        ),
        "summary": (
            "Lalat dan pengorok menyerang buah atau jaringan daun. Sanitasi dan "
            "perangkap membantu memutus siklus hidupnya."
        ),
        "steps": [
            "Pantau buah atau daun yang menunjukkan gejala bercak, liang korokan, atau kerusakan jaringan.",
            "Kumpulkan dan musnahkan buah atau bagian tanaman yang terserang, jangan dibiarkan di lahan.",
            "Gunakan perangkap metil eugenol atau perangkap kuning sesuai jenis hama.",
            "Lakukan panen tepat waktu dan jaga kebersihan lahan untuk menekan populasi.",
        ],
    },
    {
        "category": "Ngengat & Kupu-kupu",
        "keywords": (
            "moth",
            "butterfly",
            "pieris",
            "papilio",
            "ampelophaga",
            "parathrene",
            "chlumetia",
            "adristyrannus",
        ),
        "summary": (
            "Fase larva ngengat dan kupu-kupu yang merusak tanaman. Pengendalian "
            "dini pada telur dan larva muda paling efektif."
        ),
        "steps": [
            "Pantau kemunculan ngengat dewasa dan telur pada permukaan daun.",
            "Pasang perangkap cahaya atau feromon untuk memantau dan menekan populasi dewasa.",
            "Petik dan musnahkan daun yang bertelur atau berisi ulat muda.",
            "Gunakan insektisida biologis seperti Bacillus thuringiensis atau insektisida terdaftar saat populasi melampaui ambang ekonomi.",
        ],
    },
]

DEFAULT_GUIDANCE: dict[str, object] = {
    "category": "Umum",
    "summary": (
        "Identifikasi hama secara berkala dan terapkan pengendalian hama "
        "terpadu (PHT) sesuai tingkat serangan di lapangan."
    ),
    "steps": [
        "Pantau tanaman secara rutin dan catat jenis serta intensitas serangan.",
        "Buang dan musnahkan bagian tanaman yang terserang berat.",
        "Kurangi sumber inang dengan sanitasi lahan dan pengelolaan gulma.",
        "Konsultasikan dengan penyuluh pertanian sebelum menggunakan pestisida kimia.",
    ],
}


def build_guidance(class_name: str) -> dict:
    lowered = class_name.lower()
    for rule in GUIDANCE_RULES:
        keywords: tuple[str, ...] = rule["keywords"]  # type: ignore[assignment]
        if any(keyword in lowered for keyword in keywords):
            return {
                "category": rule["category"],
                "summary": rule["summary"],
                "steps": list(rule["steps"]),  # type: ignore[arg-type]
                "disclaimer": DISCLAIMER,
            }

    return {
        "category": DEFAULT_GUIDANCE["category"],
        "summary": DEFAULT_GUIDANCE["summary"],
        "steps": list(DEFAULT_GUIDANCE["steps"]),  # type: ignore[arg-type]
        "disclaimer": DISCLAIMER,
    }
