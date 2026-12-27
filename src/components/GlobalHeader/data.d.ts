export interface NoticeType {
  id: number;
  created_at: string;
  display_start: string;
  display_end: string;
  notice_summary: string;
  notice_detail: string[];
}
