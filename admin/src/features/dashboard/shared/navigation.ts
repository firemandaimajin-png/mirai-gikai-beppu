import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  FileText,
  Landmark,
  LayoutDashboard,
  LayoutTemplate,
  MessagesSquare,
  Mic,
  Newspaper,
  Settings,
  Tags,
  UserRound,
  Users,
  Vote,
} from "lucide-react";
import { siteConfig } from "@/config/site.config";

export const contentLinks = [
  {
    href: "/homepage",
    label: "トップページ",
    description:
      "トップの文章・画像・リンク・活動ステータス（会期情報）をプレビューして更新",
    icon: LayoutTemplate,
  },
  {
    href: "/minutes",
    label: "議事録要約",
    description: "本会議・委員会の開催日ごとの要約や決定事項を更新",
    icon: BookOpen,
  },
  {
    href: "/bills",
    label: "議案カード",
    description: "議案の説明・タグ・公開状態を更新",
    icon: FileText,
  },
  {
    href: "/topics",
    label: "トピックスカード",
    description: "トピックス記事と公開状態を管理",
    icon: Newspaper,
  },
  {
    href: "/general-questions",
    label: "一般質問",
    description: "一般質問の要約・一問一答・議事録リンク・公開状態を更新",
    icon: MessagesSquare,
  },
  {
    href: "/budget-view",
    label: "予算ビュー",
    description: "予算ビューのリンク先・案内文を更新（未入力時は非公開）",
    icon: BarChart3,
  },
  {
    href: "/press-conferences",
    label: "記者会見",
    description: `${siteConfig.mayorLabel}会見の発表・質疑・配付資料を編集`,
    icon: Mic,
  },
  {
    href: "/mayor-proposals",
    label: `${siteConfig.mayorLabel}提案理由`,
    description: "会議ごとの提案理由・要約・公式出典を更新",
    icon: Landmark,
  },
  {
    href: "/office-history",
    label: "交代と任期履歴",
    description: `${siteConfig.mayorLabel}・議員の退任・後任登録・再選・再就任を管理`,
    icon: Users,
  },
  {
    href: "/mayor-profile",
    label: `${siteConfig.mayorLabel}プロフィール`,
    description: `${siteConfig.mayorLabel}の氏名・写真・経歴・公式リンクを更新`,
    icon: UserRound,
  },
  {
    href: "/politician-speeches",
    label: "議員の発言",
    description: "議事録に基づく発言紹介を確認・公開",
    icon: MessagesSquare,
  },
  {
    href: "/information",
    label: "お知らせ",
    description: "トップページのお知らせを更新",
    icon: Bell,
  },
  {
    href: "/topic-voices",
    label: "インタビュー確認・公開",
    description: "回答・チャット履歴を確認し、要約を記事の「生の声」に掲載",
    icon: MessagesSquare,
  },
  {
    href: "/elections",
    label: "選挙特設ページ",
    description: "選挙設定・争点・候補者情報・開票結果を管理",
    icon: Vote,
  },
];

export const navigationGroups = [
  {
    label: "ホーム",
    links: [
      { href: "/dashboard", label: "ダッシュボード", icon: LayoutDashboard },
      { href: "/update-guide", label: "手動更新ガイド", icon: BookOpen },
    ],
  },
  {
    label: "コンテンツ更新",
    links: contentLinks,
  },
  {
    label: "紹介ページ",
    links: [{ href: "/politicians", label: "議員紹介", icon: UserRound }],
  },
  {
    label: "議会の基本設定",
    links: [
      { href: "/council-sessions", label: "定例会・会期", icon: CalendarDays },
      { href: "/committees", label: "委員会", icon: Users },
      { href: "/tags", label: "タグ", icon: Tags },
      { href: "/factions", label: "会派", icon: Users },
    ],
  },
  {
    label: "システム",
    links: [
      { href: "/ai-collection", label: "AI情報収集", icon: Settings },
      { href: "/admins", label: "管理者", icon: UserRound },
    ],
  },
];
