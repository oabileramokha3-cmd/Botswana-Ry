import type { SalesRepPublic } from '../types/index.ts';

export interface SeededSalesRepConfig {
  id: string;
  username: string;
  displayName: string;
  title: string;
  branch: string;
  whatsapp: string;
  whatsappLink: string;
}

export const DEFAULT_SALES_TEAM_SEED: SeededSalesRepConfig[] = [
  {
    id: 'rep-sethunya',
    username: 'sethunyaryagri',
    displayName: 'Sethunya Ry Agri',
    title: 'Sales Consultant',
    branch: 'Mmamashia Main Warehouse',
    whatsapp: '+267 77 587 774',
    whatsappLink: 'https://wa.me/26777587774',
  },
  {
    id: 'rep-onty',
    username: 'ontyryagri',
    displayName: 'Onty Ry Agri',
    title: 'Sales Consultant',
    branch: 'Mmamashia Main Warehouse',
    whatsapp: '+267 74 604 813',
    whatsappLink: 'https://wa.me/26774604813',
  },
  {
    id: 'rep-bantsi',
    username: 'bantsiryagri',
    displayName: 'Bantsi Ry Agri',
    title: 'Sales Consultant',
    branch: 'Mmamashia Main Warehouse',
    whatsapp: '+267 72 945 695',
    whatsappLink: 'https://wa.me/26772945695',
  },
  {
    id: 'rep-modiri',
    username: 'modiriryagri',
    displayName: 'Modiri Ry Agri',
    title: 'Sales Consultant',
    branch: 'Mmamashia Main Warehouse',
    whatsapp: '+267 74 788 209',
    whatsappLink: 'https://wa.me/26774788209',
  },
  {
    id: 'rep-tjido',
    username: 'tjidoryagri',
    displayName: 'Tjido Ry Agri',
    title: 'Sales Consultant',
    branch: 'Mmamashia Main Warehouse',
    whatsapp: '+267 77 456 191',
    whatsappLink: 'https://wa.me/26777456191',
  },
  {
    id: 'rep-keba',
    username: 'kebaryagri',
    displayName: 'Keba Ry Agri',
    title: 'Sales Consultant',
    branch: 'Mmamashia Main Warehouse',
    whatsapp: '+267 74 128 077',
    whatsappLink: 'https://wa.me/26774128077',
  },
  {
    id: 'rep-tshephang',
    username: 'tshepangryagri',
    displayName: 'Tshephang Ry Agri',
    title: 'Sales Consultant',
    branch: 'Mmamashia Main Warehouse',
    whatsapp: '+267 75 777 191',
    whatsappLink: 'https://wa.me/26775777191',
  },
];

export const DEFAULT_SALES_TEAM_PUBLIC: SalesRepPublic[] = DEFAULT_SALES_TEAM_SEED.map((rep) => ({
  id: rep.id,
  displayName: rep.displayName,
  title: rep.title,
  branch: rep.branch,
  photoUrl: '',
  whatsapp: rep.whatsapp,
  whatsappUrl: rep.whatsappLink,
}));
