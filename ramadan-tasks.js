/*
 * Starter checklist content for all 30 Ramadan days.
 * Edit these items to match your preferred checklist.
 * These are personal tracking suggestions, not a religious ruling.
 * Keep each task id unique within its category and stable after users start tracking.
 */
window.RAMADAN_TASKS = [
    {
        key: "farz",
        title: "Farz",
        subtitle: "Obligatory worship",
        tasks: [
            { id: "fast", title: "Observe today's fast (where applicable)", description: "Mark this according to your personal circumstances." },
            { id: "fajr-prayer", title: "Fajr prayer", description: "Record your obligatory Fajr prayer." },
            { id: "dhuhr-prayer", title: "Dhuhr prayer", description: "Record your obligatory Dhuhr prayer." },
            { id: "asr-prayer", title: "Asr prayer", description: "Record your obligatory Asr prayer." },
            { id: "maghrib-prayer", title: "Maghrib prayer", description: "Record your obligatory Maghrib prayer." },
            { id: "isha-prayer", title: "Isha prayer", description: "Record your obligatory Isha prayer." }
        ]
    },
    {
        key: "sunnah",
        title: "Sunnah",
        subtitle: "Daily Sunnah practices",
        tasks: [
            { id: "suhoor", title: "Have Suhoor", description: "Prepare for the fast before Fajr." },
            { id: "iftar-promptly", title: "Break the fast at Iftar time", description: "Break your fast when the time for Maghrib begins." },
            { id: "iftar-dua", title: "Make Dua at Iftar", description: "Take a moment for personal Dua." }
        ]
    },
    {
        key: "nafl",
        title: "Nafl",
        subtitle: "Optional extra worship",
        tasks: [
            { id: "quran", title: "Read or listen to the Quran", description: "Choose an amount that is manageable for you." },
            { id: "dhikr", title: "Make Dhikr", description: "Spend some time remembering Allah." },
            { id: "charity", title: "Give Sadaqah or help someone", description: "Any sincere act of kindness can be meaningful." },
            { id: "night-prayer", title: "Perform optional night prayer", description: "Optional worship according to your ability." }
        ]
    }
];
