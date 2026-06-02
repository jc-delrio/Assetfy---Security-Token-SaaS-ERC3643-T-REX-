export type Financing = {
    id: string;
    asset_id: string;
    amount: number;
    total_supply: number;
    available_supply: number;
    price: number;
    funds: number;
    min_invest: number;
    max_invest: number;
    allow_rejects: boolean;
    status: string;
    created_at: string;
};