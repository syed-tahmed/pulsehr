export type NoticeCategory = "Personal" | "Work" | "Social" | "Important";
export type NoticePriority = "Regular" | "Urgent";

export interface Notice {
  id: string;
  title: string;
  author: string;
  date: string;
  content: string;
  category: NoticeCategory;
  priority: NoticePriority;
  isFavourite: boolean;
}

export const INITIAL_NOTICES: Notice[] = [
  {
    id: "not-1",
    title: "Quarterly Town Hall & Product Roadmap 2025",
    author: "Jamila Khan",
    date: "29/8/2025",
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English.",
    category: "Work",
    priority: "Regular",
    isFavourite: true,
  },
  {
    id: "not-2",
    title: "Office Network Maintenance & Downtime Window",
    author: "Tech Support Team",
    date: "20/8/2025",
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English.",
    category: "Important",
    priority: "Urgent",
    isFavourite: false,
  },
  {
    id: "not-3",
    title: "Annual Sports Day & Team Social Gathering",
    author: "HR Culture Club",
    date: "12/8/2025",
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English. Many desktop publishing packages and web page editors now use Lorem Ipsum as their default model text.",
    category: "Social",
    priority: "Regular",
    isFavourite: true,
  },
  {
    id: "not-4",
    title: "New Health & Dental Benefits Enrollment Open",
    author: "People Operations",
    date: "05/8/2025",
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard. We are excited to announce our upgraded comprehensive wellness packages starting next month. Please check your benefits portal before deadline.",
    category: "Personal",
    priority: "Regular",
    isFavourite: false,
  },
];
