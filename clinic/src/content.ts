// Fictional demo business. Everything here is invented for a sales demo.
// Shared by the site (client) and the agent (server) so both say the same thing.

export const CLINIC = {
  name: "מנוף",
  fullName: "מנוף — פיזיותרפיה ושיקום ספורט",
  nameEn: "Manof Physio",
  area: "מודיעין",
  addressNote: "מרכז מודיעין, קומה 2 עם מעלית וחניה בבניין",
  hours: [
    { days: "ראשון–חמישי", time: "07:30–20:00" },
    { days: "שישי", time: "08:00–13:00" },
    { days: "שבת", time: "סגור" }
  ],
  services: [
    {
      id: "assessment",
      name: "אבחון ראשון",
      minutes: 60,
      price: 380,
      blurb: "בדיקה מלאה, הסבר מה קורה ותוכנית טיפול כתובה כבר בפגישה הראשונה."
    },
    {
      id: "back_neck",
      name: "כאבי גב וצוואר",
      minutes: 45,
      price: 320,
      blurb: "טיפול ידני ותרגילים שמחזירים תנועה, בלי שבועות של המתנה."
    },
    {
      id: "sports",
      name: "שיקום ספורט",
      minutes: 45,
      price: 340,
      blurb: "ריצה, כדורגל, פדל או חדר כושר: חוזרים לאימון עם תוכנית מדורגת."
    },
    {
      id: "post_op",
      name: "שיקום אחרי ניתוח",
      minutes: 45,
      price: 340,
      blurb: "ברך, כתף או קרסול: ליווי צמוד לפי פרוטוקול המנתח."
    }
  ],
  therapists: [
    { id: "t1", name: "דנה אלמוג", role: "שיקום ספורט וברכיים", initials: "ד״א" },
    { id: "t2", name: "יואב שגיא", role: "גב, צוואר וטיפול ידני", initials: "י״ש" },
    { id: "t3", name: "מאיה רז", role: "שיקום אחרי ניתוח וכתפיים", initials: "מ״ר" }
  ],
  insurance:
    "קליניקה פרטית. אנחנו נותנים קבלה מפורטת להחזר מביטוח משלים או פרטי. אין הסדר ישיר עם קופות החולים.",
  cancellation: "ביטול או שינוי עד 24 שעות לפני התור, בלי עלות.",
  firstVisit: [
    { title: "שיחה ובדיקה", text: "מספרים מה כואב ומתי, ובודקים תנועה, כוח ויציבות." },
    { title: "הסבר ברור", text: "מה כנראה קורה, מה המטרה ומה לוח הזמנים הסביר." },
    { title: "תוכנית ליד הבית", text: "שלושה עד חמישה תרגילים, עם סרטון קצר לכל אחד." }
  ],
  bring: "בגדים נוחים, הפניה או סיכום ניתוח אם יש, ורשימת תרופות.",
  parking: "חניה חינם בחניון הבניין לשעה וחצי."
} as const;

export type ServiceId = (typeof CLINIC.services)[number]["id"];
export const SERVICE_IDS = CLINIC.services.map((s) => s.id) as [ServiceId, ...ServiceId[]];

export const DEMO_CAPTION = "הדמיה לעסק בדיוני; חלק מההדמיות נוצרו בעזרת AI";
