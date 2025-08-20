export interface DealershipMetrics {
  sales: {
    totalRevenue: number;
    revenueChange: number;
    target: number;
    unitsTotal: number;
    unitsChange: number;
    avgDealValue: number;
    avgDealChange: number;
    topModel: string;
    topModelSales: number;
  };
  service: {
    totalRevenue: number;
    revenueChange: number;
    target: number;
    jobsCompleted: number;
    jobsChange: number;
    avgJobValue: number;
    avgJobValueChange: number;
    customerSatisfaction: number;
    satisfactionChange: number;
  };
  insurance: {
    totalRevenue: number;
    revenueChange: number;
    target: number;
    policiesTotal: number;
    policiesChange: number;
    renewalRate: number;
    renewalChange: number;
    avgPremium: number;
    premiumChange: number;
  };
}

export const mockMetrics: DealershipMetrics = {
  sales: {
    totalRevenue: 12500000,
    revenueChange: 12.5,
    target: 14000000,
    unitsTotal: 45,
    unitsChange: 8.2,
    avgDealValue: 277777,
    avgDealChange: 3.8,
    topModel: "Hyundai Creta",
    topModelSales: 18,
  },
  service: {
    totalRevenue: 850000,
    revenueChange: -3.2,
    target: 900000,
    jobsCompleted: 234,
    jobsChange: 5.1,
    avgJobValue: 3632,
    avgJobValueChange: -8.5,
    customerSatisfaction: 4.2,
    satisfactionChange: 0.3,
  },
  insurance: {
    totalRevenue: 320000,
    revenueChange: 18.7,
    target: 350000,
    policiesTotal: 89,
    policiesChange: 15.3,
    renewalRate: 78.5,
    renewalChange: 5.2,
    avgPremium: 3595,
    premiumChange: 2.8,
  },
};

export const monthlyRevenueData = [
  { month: "Jul", sales: 9800000, service: 720000, insurance: 280000 },
  { month: "Aug", sales: 11000000, service: 780000, insurance: 290000 },
  { month: "Sep", sales: 12500000, service: 850000, insurance: 320000 },
  { month: "Oct", sales: 11800000, service: 820000, insurance: 310000 },
  { month: "Nov", sales: 13500000, service: 890000, insurance: 340000 },
  { month: "Dec", sales: 14200000, service: 920000, insurance: 360000 },
];

export const salesByModel = [
  { model: "Creta", units: 18, revenue: 5400000, color: "#3b82f6" },
  { model: "Venue", units: 12, revenue: 2400000, color: "#f59e0b" },
  { model: "i20", units: 8, revenue: 1600000, color: "#84cc16" },
  { model: "Verna", units: 5, revenue: 1250000, color: "#ef4444" },
  { model: "Alcazar", units: 2, revenue: 800000, color: "#8b5cf6" },
];

export const serviceAdvisors = [
  {
    id: 1,
    name: "Rajesh Kumar",
    jobs: 45,
    revenue: 180000,
    rating: 4.8,
    efficiency: 92,
    specialization: "Engine & Transmission",
    experience: "8 years",
    avatar: "/indian-male-professional.png",
  },
  {
    id: 2,
    name: "Priya Sharma",
    jobs: 38,
    revenue: 165000,
    rating: 4.6,
    efficiency: 88,
    specialization: "Electrical & AC",
    experience: "6 years",
    avatar: "/indian-female-professional.png",
  },
  {
    id: 3,
    name: "Amit Singh",
    jobs: 42,
    revenue: 175000,
    rating: 4.7,
    efficiency: 90,
    specialization: "Body & Paint",
    experience: "10 years",
    avatar: "/indian-professional-beard.png",
  },
  {
    id: 4,
    name: "Neha Patel",
    jobs: 35,
    revenue: 145000,
    rating: 4.5,
    efficiency: 85,
    specialization: "General Service",
    experience: "4 years",
    avatar: "/indian-female-professional-glasses.png",
  },
];

export const recentServiceJobs = [
  {
    id: "SVC-2024-001",
    customer: "Rohit Mehta",
    phone: "+91 98765 43210",
    vehicle: "Hyundai Creta 2023",
    regNo: "MH 01 AB 1234",
    service: "Regular Service + Oil Change",
    status: "completed",
    amount: 4500,
    advisor: "Rajesh Kumar",
    startTime: "09:30 AM",
    completedTime: "11:45 AM",
    nextService: "2024-06-15",
  },
  {
    id: "SVC-2024-002",
    customer: "Anjali Gupta",
    phone: "+91 87654 32109",
    vehicle: "Hyundai i20 2022",
    regNo: "DL 08 CD 5678",
    service: "AC Repair + Compressor Replacement",
    status: "in-progress",
    amount: 8200,
    advisor: "Priya Sharma",
    startTime: "10:15 AM",
    estimatedCompletion: "02:30 PM",
    progress: 65,
  },
  {
    id: "SVC-2024-003",
    customer: "Vikram Joshi",
    phone: "+91 76543 21098",
    vehicle: "Hyundai Venue 2021",
    regNo: "KA 03 EF 9012",
    service: "Body Work + Dent Removal",
    status: "pending",
    amount: 15000,
    advisor: "Amit Singh",
    scheduledTime: "02:00 PM",
    estimatedDuration: "4 hours",
  },
  {
    id: "SVC-2024-004",
    customer: "Sunita Rao",
    phone: "+91 65432 10987",
    vehicle: "Hyundai Verna 2023",
    regNo: "TN 09 GH 3456",
    service: "Brake Service + Pad Replacement",
    status: "completed",
    amount: 6800,
    advisor: "Neha Patel",
    startTime: "08:00 AM",
    completedTime: "10:30 AM",
    nextService: "2024-09-15",
  },
];

export const insurancePolicies = [
  {
    id: "INS-2024-001",
    customer: "Arjun Reddy",
    vehicle: "Hyundai Creta 2024",
    policyType: "Comprehensive",
    premium: 4500,
    status: "active",
    expiryDate: "2025-03-15",
    advisor: "Kavita Jain",
  },
  {
    id: "INS-2024-002",
    customer: "Meera Nair",
    vehicle: "Hyundai i20 2023",
    policyType: "Third Party",
    premium: 2800,
    status: "renewal-due",
    expiryDate: "2024-01-20",
    advisor: "Ravi Kumar",
  },
];

export const departmentTargets = [
  { name: "Sales", current: 89.3, target: 100, label: "Monthly Target" },
  { name: "Service", current: 94.4, target: 100, label: "Revenue Target" },
  { name: "Insurance", current: 91.4, target: 100, label: "Policy Target" },
];

export const customerFeedback = [
  {
    id: 1,
    customer: "Rohit Mehta",
    rating: 5,
    comment: "Excellent service! Quick and professional work.",
    service: "Regular Service",
    date: "2024-01-10",
  },
  {
    id: 2,
    customer: "Anjali Gupta",
    rating: 4,
    comment: "Good service, but took longer than expected.",
    service: "AC Repair",
    date: "2024-01-09",
  },
  {
    id: 3,
    customer: "Vikram Joshi",
    rating: 5,
    comment: "Amazing body work! Car looks brand new.",
    service: "Body Work",
    date: "2024-01-08",
  },
];

export const customerSatisfactionData = [
  { name: "Excellent", value: 45, color: "#22c55e" },
  { name: "Good", value: 35, color: "#3b82f6" },
  { name: "Average", value: 15, color: "#f59e0b" },
  { name: "Poor", value: 5, color: "#ef4444" },
];

export const businessAlerts: Array<{
  type: "warning" | "success" | "info";
  message: string;
  action: string;
  priority: "high" | "medium" | "low";
}> = [
  {
    type: "warning",
    message:
      "Service department is approaching monthly target with 5 days remaining",
    action: "Focus on high-value services and upselling accessories",
    priority: "medium",
  },
  {
    type: "success",
    message: "Insurance renewals are 18% above target this month",
    action: "Continue current renewal strategies and expand to new customers",
    priority: "low",
  },
  {
    type: "info",
    message: "Hyundai Creta inventory is running low (8 units remaining)",
    action: "Place urgent order for popular variants and colors",
    priority: "high",
  },
  {
    type: "warning",
    message: "Customer satisfaction in bodyshop services dropped to 4.1/5",
    action: "Review bodyshop processes and provide additional training",
    priority: "medium",
  },
];

export const departmentData = {
  workshop: {
    revenue: 450000,
    revenuePercentage: 75,
    jobs: 156,
    avgTime: 2.5,
  },
  bodyshop: {
    revenue: 280000,
    revenuePercentage: 60,
    jobs: 45,
    avgTime: 8.5,
  },
  accessories: {
    revenue: 120000,
    revenuePercentage: 85,
    jobs: 33,
    avgTime: 1.2,
  },
};

export const dailyJobsData = [
  { day: "Mon", completed: 45, pending: 12, cancelled: 3 },
  { day: "Tue", completed: 52, pending: 8, cancelled: 2 },
  { day: "Wed", completed: 38, pending: 15, cancelled: 4 },
  { day: "Thu", completed: 48, pending: 10, cancelled: 1 },
  { day: "Fri", completed: 55, pending: 6, cancelled: 2 },
  { day: "Sat", completed: 42, pending: 18, cancelled: 5 },
  { day: "Sun", completed: 28, pending: 22, cancelled: 3 },
];

export const serviceTypeDistribution = [
  { name: "Regular Service", value: 35, color: "#3b82f6" },
  { name: "Repairs", value: 28, color: "#f59e0b" },
  { name: "Body Work", value: 20, color: "#84cc16" },
  { name: "Accessories", value: 17, color: "#ef4444" },
];

export interface ExtendedDealershipMetrics extends DealershipMetrics {
  customerSatisfaction: Array<{ name: string; value: number; color: string }>;
  alerts: Array<{
    type: "warning" | "success" | "info";
    message: string;
    action: string;
    priority: "high" | "medium" | "low";
  }>;
  department: typeof departmentData;
  dailyJobsData: typeof dailyJobsData;
  serviceTypeDistribution: typeof serviceTypeDistribution;
}

export const extendedMockMetrics: ExtendedDealershipMetrics = {
  ...mockMetrics,
  customerSatisfaction: customerSatisfactionData,
  alerts: businessAlerts,
  department: departmentData,
  dailyJobsData: dailyJobsData,
  serviceTypeDistribution: serviceTypeDistribution,
};
