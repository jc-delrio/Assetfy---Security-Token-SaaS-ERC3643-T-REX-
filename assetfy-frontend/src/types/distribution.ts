export type Distribution = {
    id: string;
    company_id: string;
    asset_id: string;
    total_amount: number;
    created_at: string;
};

export type DistributionClaim = {
    id: string;
    distribution_id: string;
    investor_address: string;
    amount: number;
    status: 'pending' | 'withdrawn' | 'reclaimed';
    withdrawn_at: string | null;
    created_at: string;
    distribution?: Distribution;
};