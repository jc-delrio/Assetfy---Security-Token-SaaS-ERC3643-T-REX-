export type Financing = {
    id: string;
    asset_id: string;
    amount: number;
    price: number;
    min_investment: number;
    max_investment: number;
    allow_rejects: boolean;
    status: string;
};