export interface MemberProfile {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    avatar: string | null;
    memberCode: string | null;
    status: string;
    household?: {
        id: string;
        name: string;
        members: MemberProfile[];
    } | null;
}

export interface Devotional {
    id: string;
    title: string;
    scripture: string;
    content: string;
    author: string | null;
    date: Date;
}

export interface HubEvent {
    id: string;
    name: string;
    date: Date;
    location: string | null;
    type: string;
}

export interface ImpactStat {
    label: string;
    value: string | number;
    iconType: "CLOCK" | "HEART" | "USERS" | "ACTIVITY";
}

export interface Milestone {
    id: string;
    label: string;
    description: string;
    status: "completed" | "current" | "upcoming";
}

export interface DashboardData {
    member: MemberProfile | null;
    isLive: boolean;
    liveEvent: HubEvent | null;
    devotional: Devotional | null;
    nextEvent: HubEvent | null;
    globalStats: {
        soulsReached: number;
    };
    personalStats: ImpactStat[];
    milestones: Milestone[];
    givingLevel?: string;
    givingStatus?: string;
}

export interface FinancialSummary {
    totalGiven: number;
    lastGiftDate: Date | null;
}

export interface Transaction {
    id: string;
    amount: number;
    type: string;
    category: string;
    paymentMethod: string;
    date: Date;
    description: string | null;
}
