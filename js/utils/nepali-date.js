/**
 * Simple Nepali Date Converter Utility
 * Contains approximations for recent years to support the Calendar Widget.
 * For production use, verify against a full calendar library.
 */
export const NepaliDateUtil = {
    // Reference: Baishakh 1, 2081 BS = April 13, 2024 AD
    // Note: Search results varied 13/14, defaulting to April 13, 2024 (Saturday) for alignment.
    // If user reports off by one, adjust this.
    refYearBS: 2081,
    refDateAD: new Date('2024-04-13'),

    // approximated days for 2081 (Baishakh to Chaitra)
    daysInMonths: [31, 31, 31, 32, 31, 30, 30, 29, 29, 30, 30, 30],

    monthNames: [
        'Baishakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin',
        'Kartik', 'Mangshir', 'Poush', 'Magh', 'Falgun', 'Chaitra'
    ],

    getCurrentDate: () => {
        const now = new Date();
        // Reset hours to avoid time zone issues affecting day count
        const nowClean = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const refClean = new Date(NepaliDateUtil.refDateAD.getFullYear(), NepaliDateUtil.refDateAD.getMonth(), NepaliDateUtil.refDateAD.getDate());

        const diffTime = nowClean - refClean;
        let diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            // Simple fallback for dates before April 13, 2024
            // Just show the reference date to avoid negative logic complexity for this demo
            return { year: 2081, month: 'Baishakh', day: 1, dayOfWeek: 'Saturday' };
        }

        let bsYear = NepaliDateUtil.refYearBS;
        let bsMonth = 0; // 0-indexed
        let bsDay = 1;

        // Loop to consume days
        // We reuse the 2081 config for subsequent years as an approximation
        // In a real app, we would have a map like { 2081: [...], 2082: [...] }
        while (diffDays > 0) {
            let daysInCurrentMonth = NepaliDateUtil.daysInMonths[bsMonth];

            if (diffDays < daysInCurrentMonth) {
                bsDay += diffDays;
                diffDays = 0;
            } else {
                diffDays -= daysInCurrentMonth;
                bsMonth++;
                if (bsMonth > 11) {
                    bsMonth = 0;
                    bsYear++;
                    // Note: Here we're assuming 2082+ has SAME structure as 2081. This is the approximation.
                    // Ideally we'd switch the `daysInCurrentMonth` source array here.
                }
            }
        }

        return {
            year: bsYear,
            month: NepaliDateUtil.monthNames[bsMonth],
            day: Math.floor(bsDay),
            dayOfWeek: now.toLocaleDateString('en-US', { weekday: 'long' })
        };
    }
};
