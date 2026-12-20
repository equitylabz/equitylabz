import classIcon from "@/assets/teacherboard-icons/class.webp.asset.json";
import students from "@/assets/teacherboard-icons/students.webp.asset.json";
import portfolios from "@/assets/teacherboard-icons/portfolios.webp.asset.json";
import lessons from "@/assets/teacherboard-icons/lessons.webp.asset.json";

/** Illustrated 3D icons for the four Teacherboard sections. */
export const TEACHERBOARD_ICONS = {
  class: classIcon.url,
  students: students.url,
  portfolios: portfolios.url,
  lessons: lessons.url,
} as const;
export type TeacherboardIcon = keyof typeof TEACHERBOARD_ICONS;
