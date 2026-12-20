import classIcon from "@/assets/teacherboard-icons/class.webp.asset.json";
import students from "@/assets/teacherboard-icons/students.webp.asset.json";
import portfolios from "@/assets/teacherboard-icons/portfolios.webp.asset.json";
import lessons from "@/assets/teacherboard-icons/lessons.webp.asset.json";
import rank from "@/assets/teacherboard-icons/rank.webp.asset.json";
import certificate from "@/assets/teacherboard-icons/certificate.webp.asset.json";
import card from "@/assets/teacherboard-icons/card.webp.asset.json";

/** Illustrated 3D icons for the Teacherboard sections and the student card. */
export const TEACHERBOARD_ICONS = {
  class: classIcon.url,
  students: students.url,
  portfolios: portfolios.url,
  lessons: lessons.url,
  rank: rank.url,
  certificate: certificate.url,
  card: card.url,
} as const;
export type TeacherboardIcon = keyof typeof TEACHERBOARD_ICONS;
