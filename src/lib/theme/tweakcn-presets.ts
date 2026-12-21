export type AppThemeId =
	| 'default'
	| 'modern-minimal'
	| 'catppuccin'
	| 'supabase'
	| 'graphite'
	| 't3-chat'
	| 'twitter'
	| 'amethyst-haze'
	| 'cosmic-night'
	| 'amber-minimal'
	| 'kodama-grove';

export interface AppThemeTokens {
	background: string;
	foreground: string;
	card: string;
	'card-foreground': string;
	popover: string;
	'popover-foreground': string;
	primary: string;
	'primary-foreground': string;
	secondary: string;
	'secondary-foreground': string;
	muted: string;
	'muted-foreground': string;
	accent: string;
	'accent-foreground': string;
	destructive: string;
	'destructive-foreground': string;
	border: string;
	input: string;
	ring: string;
	radius?: string;
}

export interface AppThemePreset {
	id: AppThemeId;
	label: string;
	styles: {
		light: Partial<AppThemeTokens>;
		dark: Partial<AppThemeTokens>;
	};
}

export const APP_THEME_TOKEN_KEYS: readonly (keyof AppThemeTokens)[] = [
	'background',
	'foreground',
	'card',
	'card-foreground',
	'popover',
	'popover-foreground',
	'primary',
	'primary-foreground',
	'secondary',
	'secondary-foreground',
	'muted',
	'muted-foreground',
	'accent',
	'accent-foreground',
	'destructive',
	'destructive-foreground',
	'border',
	'input',
	'ring',
	'radius'
] as const;

const TWEAKCN_DATA: Record<Exclude<AppThemeId, 'default'>, Omit<AppThemePreset, 'id'>> = {
	'modern-minimal': {
		label: 'Modern Minimal',
		styles: {
			light: {
				background: '#ffffff',
				foreground: '#333333',
				card: '#ffffff',
				'card-foreground': '#333333',
				popover: '#ffffff',
				'popover-foreground': '#333333',
				primary: '#3b82f6',
				'primary-foreground': '#ffffff',
				secondary: '#f3f4f6',
				'secondary-foreground': '#4b5563',
				muted: '#f9fafb',
				'muted-foreground': '#6b7280',
				accent: '#e0f2fe',
				'accent-foreground': '#1e3a8a',
				destructive: '#ef4444',
				'destructive-foreground': '#ffffff',
				border: '#e5e7eb',
				input: '#e5e7eb',
				ring: '#3b82f6',
				radius: '0.375rem'
			},
			dark: {
				background: '#171717',
				foreground: '#e5e5e5',
				card: '#262626',
				'card-foreground': '#e5e5e5',
				popover: '#262626',
				'popover-foreground': '#e5e5e5',
				primary: '#3b82f6',
				'primary-foreground': '#ffffff',
				secondary: '#262626',
				'secondary-foreground': '#e5e5e5',
				muted: '#1f1f1f',
				'muted-foreground': '#a3a3a3',
				accent: '#1e3a8a',
				'accent-foreground': '#bfdbfe',
				destructive: '#ef4444',
				'destructive-foreground': '#ffffff',
				border: '#404040',
				input: '#404040',
				ring: '#3b82f6',
				radius: '0.375rem'
			}
		}
	},
	catppuccin: {
		label: 'Catppuccin',
		styles: {
			light: {
				background: '#eff1f5',
				foreground: '#4c4f69',
				card: '#ffffff',
				'card-foreground': '#4c4f69',
				popover: '#ccd0da',
				'popover-foreground': '#4c4f69',
				primary: '#8839ef',
				'primary-foreground': '#ffffff',
				secondary: '#ccd0da',
				'secondary-foreground': '#4c4f69',
				muted: '#dce0e8',
				'muted-foreground': '#6c6f85',
				accent: '#04a5e5',
				'accent-foreground': '#ffffff',
				destructive: '#d20f39',
				'destructive-foreground': '#ffffff',
				border: '#bcc0cc',
				input: '#ccd0da',
				ring: '#8839ef',
				radius: '0.35rem'
			},
			dark: {
				background: '#181825',
				foreground: '#cdd6f4',
				card: '#1e1e2e',
				'card-foreground': '#cdd6f4',
				popover: '#45475a',
				'popover-foreground': '#cdd6f4',
				primary: '#cba6f7',
				'primary-foreground': '#1e1e2e',
				secondary: '#585b70',
				'secondary-foreground': '#cdd6f4',
				muted: '#292c3c',
				'muted-foreground': '#a6adc8',
				accent: '#89dceb',
				'accent-foreground': '#1e1e2e',
				destructive: '#f38ba8',
				'destructive-foreground': '#1e1e2e',
				border: '#313244',
				input: '#313244',
				ring: '#cba6f7'
			}
		}
	},
	supabase: {
		label: 'Supabase',
		styles: {
			light: {
				background: '#fcfcfc',
				foreground: '#171717',
				card: '#fcfcfc',
				'card-foreground': '#171717',
				popover: '#fcfcfc',
				'popover-foreground': '#525252',
				primary: '#72e3ad',
				'primary-foreground': '#1e2723',
				secondary: '#fdfdfd',
				'secondary-foreground': '#171717',
				muted: '#ededed',
				'muted-foreground': '#202020',
				accent: '#ededed',
				'accent-foreground': '#202020',
				destructive: '#ca3214',
				'destructive-foreground': '#fffcfc',
				border: '#dfdfdf',
				input: '#f6f6f6',
				ring: '#72e3ad',
				radius: '0.5rem'
			},
			dark: {
				background: '#121212',
				foreground: '#e2e8f0',
				card: '#171717',
				'card-foreground': '#e2e8f0',
				popover: '#242424',
				'popover-foreground': '#a9a9a9',
				primary: '#006239',
				'primary-foreground': '#dde8e3',
				secondary: '#242424',
				'secondary-foreground': '#fafafa',
				muted: '#1f1f1f',
				'muted-foreground': '#a2a2a2',
				accent: '#313131',
				'accent-foreground': '#fafafa',
				destructive: '#541c15',
				'destructive-foreground': '#ede9e8',
				border: '#292929',
				input: '#242424',
				ring: '#4ade80'
			}
		}
	},
	graphite: {
		label: 'Graphite',
		styles: {
			light: {
				background: '#f0f0f0',
				foreground: '#333333',
				card: '#f5f5f5',
				'card-foreground': '#333333',
				popover: '#f5f5f5',
				'popover-foreground': '#333333',
				primary: '#606060',
				'primary-foreground': '#ffffff',
				secondary: '#e0e0e0',
				'secondary-foreground': '#333333',
				muted: '#d9d9d9',
				'muted-foreground': '#666666',
				accent: '#c0c0c0',
				'accent-foreground': '#333333',
				destructive: '#cc3333',
				'destructive-foreground': '#ffffff',
				border: '#d0d0d0',
				input: '#e0e0e0',
				ring: '#606060',
				radius: '0.35rem'
			},
			dark: {
				background: '#1a1a1a',
				foreground: '#d9d9d9',
				card: '#202020',
				'card-foreground': '#d9d9d9',
				popover: '#202020',
				'popover-foreground': '#d9d9d9',
				primary: '#a0a0a0',
				'primary-foreground': '#1a1a1a',
				secondary: '#303030',
				'secondary-foreground': '#d9d9d9',
				muted: '#2a2a2a',
				'muted-foreground': '#808080',
				accent: '#404040',
				'accent-foreground': '#d9d9d9',
				destructive: '#e06666',
				'destructive-foreground': '#ffffff',
				border: '#353535',
				input: '#303030',
				ring: '#a0a0a0'
			}
		}
	},
	't3-chat': {
		label: 'T3 Chat',
		styles: {
			light: {
				background: '#faf5fa',
				foreground: '#501854',
				card: '#faf5fa',
				'card-foreground': '#501854',
				popover: '#ffffff',
				'popover-foreground': '#501854',
				primary: '#a84370',
				'primary-foreground': '#ffffff',
				secondary: '#f1c4e6',
				'secondary-foreground': '#77347c',
				muted: '#f6e5f3',
				'muted-foreground': '#834588',
				accent: '#f1c4e6',
				'accent-foreground': '#77347c',
				destructive: '#ab4347',
				'destructive-foreground': '#ffffff',
				border: '#efbdeb',
				input: '#e7c1dc',
				ring: '#db2777',
				radius: '0.5rem'
			},
			dark: {
				background: '#221d27',
				foreground: '#d2c4de',
				card: '#2c2632',
				'card-foreground': '#dbc5d2',
				popover: '#100a0e',
				'popover-foreground': '#f8f1f5',
				primary: '#a3004c',
				'primary-foreground': '#efc0d8',
				secondary: '#362d3d',
				'secondary-foreground': '#d4c7e1',
				muted: '#28222d',
				'muted-foreground': '#c2b6cf',
				accent: '#463753',
				'accent-foreground': '#f8f1f5',
				destructive: '#301015',
				'destructive-foreground': '#ffffff',
				border: '#3b3237',
				input: '#3e343c',
				ring: '#db2777'
			}
		}
	},
	twitter: {
		label: 'Twitter',
		styles: {
			light: {
				background: '#ffffff',
				foreground: '#0f1419',
				card: '#f7f8f8',
				'card-foreground': '#0f1419',
				popover: '#ffffff',
				'popover-foreground': '#0f1419',
				primary: '#1e9df1',
				'primary-foreground': '#ffffff',
				secondary: '#0f1419',
				'secondary-foreground': '#ffffff',
				muted: '#E5E5E6',
				'muted-foreground': '#0f1419',
				accent: '#E3ECF6',
				'accent-foreground': '#1e9df1',
				destructive: '#f4212e',
				'destructive-foreground': '#ffffff',
				border: '#e1eaef',
				input: '#f7f9fa',
				ring: '#1da1f2',
				radius: '1.3rem'
			},
			dark: {
				background: '#000000',
				foreground: '#e7e9ea',
				card: '#17181c',
				'card-foreground': '#d9d9d9',
				popover: '#000000',
				'popover-foreground': '#e7e9ea',
				primary: '#1c9cf0',
				'primary-foreground': '#ffffff',
				secondary: '#f0f3f4',
				'secondary-foreground': '#0f1419',
				muted: '#181818',
				'muted-foreground': '#72767a',
				accent: '#061622',
				'accent-foreground': '#1c9cf0',
				destructive: '#f4212e',
				'destructive-foreground': '#ffffff',
				border: '#242628',
				input: '#22303c',
				ring: '#1da1f2'
			}
		}
	},
	'amethyst-haze': {
		label: 'Amethyst Haze',
		styles: {
			light: {
				background: '#f8f7fa',
				foreground: '#3d3c4f',
				card: '#ffffff',
				'card-foreground': '#3d3c4f',
				popover: '#ffffff',
				'popover-foreground': '#3d3c4f',
				primary: '#8a79ab',
				'primary-foreground': '#f8f7fa',
				secondary: '#dfd9ec',
				'secondary-foreground': '#3d3c4f',
				muted: '#dcd9e3',
				'muted-foreground': '#6b6880',
				accent: '#e6a5b8',
				'accent-foreground': '#4b2e36',
				destructive: '#d95c5c',
				'destructive-foreground': '#f8f7fa',
				border: '#cec9d9',
				input: '#eae7f0',
				ring: '#8a79ab',
				radius: '0.5rem'
			},
			dark: {
				background: '#1a1823',
				foreground: '#e0ddef',
				card: '#232030',
				'card-foreground': '#e0ddef',
				popover: '#232030',
				'popover-foreground': '#e0ddef',
				primary: '#a995c9',
				'primary-foreground': '#1a1823',
				secondary: '#5a5370',
				'secondary-foreground': '#e0ddef',
				muted: '#242031',
				'muted-foreground': '#a09aad',
				accent: '#372e3f',
				'accent-foreground': '#f2b8c6',
				destructive: '#e57373',
				'destructive-foreground': '#1a1823',
				border: '#302c40',
				input: '#2a273a',
				ring: '#a995c9'
			}
		}
	},
	'cosmic-night': {
		label: 'Cosmic Night',
		styles: {
			light: {
				background: '#f5f5ff',
				foreground: '#2a2a4a',
				card: '#ffffff',
				'card-foreground': '#2a2a4a',
				popover: '#ffffff',
				'popover-foreground': '#2a2a4a',
				primary: '#6e56cf',
				'primary-foreground': '#ffffff',
				secondary: '#e4dfff',
				'secondary-foreground': '#4a4080',
				muted: '#f0f0fa',
				'muted-foreground': '#6c6c8a',
				accent: '#d8e6ff',
				'accent-foreground': '#2a2a4a',
				destructive: '#ff5470',
				'destructive-foreground': '#ffffff',
				border: '#e0e0f0',
				input: '#e0e0f0',
				ring: '#6e56cf',
				radius: '0.5rem'
			},
			dark: {
				background: '#0f0f1a',
				foreground: '#e2e2f5',
				card: '#1a1a2e',
				'card-foreground': '#e2e2f5',
				popover: '#1a1a2e',
				'popover-foreground': '#e2e2f5',
				primary: '#a48fff',
				'primary-foreground': '#0f0f1a',
				secondary: '#2d2b55',
				'secondary-foreground': '#c4c2ff',
				muted: '#222244',
				'muted-foreground': '#a0a0c0',
				accent: '#303060',
				'accent-foreground': '#e2e2f5',
				destructive: '#ff5470',
				'destructive-foreground': '#ffffff',
				border: '#303052',
				input: '#303052',
				ring: '#a48fff',
				radius: '0.5rem'
			}
		}
	},
	'amber-minimal': {
		label: 'Amber Minimal',
		styles: {
			light: {
				background: '#ffffff',
				foreground: '#262626',
				card: '#ffffff',
				'card-foreground': '#262626',
				popover: '#ffffff',
				'popover-foreground': '#262626',
				primary: '#f59e0b',
				'primary-foreground': '#000000',
				secondary: '#f3f4f6',
				'secondary-foreground': '#4b5563',
				muted: '#f9fafb',
				'muted-foreground': '#6b7280',
				accent: '#fffbeb',
				'accent-foreground': '#92400e',
				destructive: '#ef4444',
				'destructive-foreground': '#ffffff',
				border: '#e5e7eb',
				input: '#e5e7eb',
				ring: '#f59e0b',
				radius: '0.375rem'
			},
			dark: {
				background: '#171717',
				foreground: '#e5e5e5',
				card: '#262626',
				'card-foreground': '#e5e5e5',
				popover: '#262626',
				'popover-foreground': '#e5e5e5',
				primary: '#f59e0b',
				'primary-foreground': '#000000',
				secondary: '#262626',
				'secondary-foreground': '#e5e5e5',
				muted: '#1f1f1f',
				'muted-foreground': '#a3a3a3',
				accent: '#92400e',
				'accent-foreground': '#fde68a',
				destructive: '#ef4444',
				'destructive-foreground': '#ffffff',
				border: '#404040',
				input: '#404040',
				ring: '#f59e0b'
			}
		}
	},
	'kodama-grove': {
		label: 'Kodama Grove',
		styles: {
			light: {
				background: '#e4d7b0',
				foreground: '#5c4b3e',
				card: '#e7dbbf',
				'card-foreground': '#5c4b3e',
				popover: '#f3ead2',
				'popover-foreground': '#5c4b3e',
				primary: '#8d9d4f',
				'primary-foreground': '#fdfbf6',
				secondary: '#decea0',
				'secondary-foreground': '#5c4b3e',
				muted: '#decea0',
				'muted-foreground': '#85766a',
				accent: '#dbc894',
				'accent-foreground': '#5c4b3e',
				destructive: '#d98b7e',
				'destructive-foreground': '#faf8f2',
				border: '#b19681',
				input: '#dbc894',
				ring: '#9db18c',
				radius: '0.425rem'
			},
			dark: {
				background: '#3a3529',
				foreground: '#ede4d4',
				card: '#413c33',
				'card-foreground': '#ede4d4',
				popover: '#413c33',
				'popover-foreground': '#ede4d4',
				primary: '#8a9f7b',
				'primary-foreground': '#2a2521',
				secondary: '#5a5345',
				'secondary-foreground': '#ede4d4',
				muted: '#4a4439',
				'muted-foreground': '#a8a096',
				accent: '#a18f5c',
				'accent-foreground': '#2a2521',
				destructive: '#b5766a',
				'destructive-foreground': '#f0e9db',
				border: '#5a5345',
				input: '#5a5345',
				ring: '#8a9f7b'
			}
		}
	}
};

export const APP_THEME_PRESETS: readonly AppThemePreset[] = [
	{
		id: 'default',
		label: 'Default (Zinc)',
		styles: {
			light: { background: '#ffffff', primary: '#18181b' },
			dark: { background: '#09090b', primary: '#fafafa' }
		}
	},
	...wantedIds()
];

function wantedIds(): AppThemePreset[] {
	return (Object.keys(TWEAKCN_DATA) as Exclude<AppThemeId, 'default'>[]).map((id) => ({
		id,
		...TWEAKCN_DATA[id]
	}));
}
