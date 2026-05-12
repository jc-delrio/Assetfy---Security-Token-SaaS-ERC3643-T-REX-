export type Project = {
    id: string;
    created_at: Date;
    name: string;
    symbol: string;
    address: string;
    type: string;
    region: string;
    status: string;
    description: string;
    profitability: number;
    company_id: string;
    cover_image: string | null;
};
