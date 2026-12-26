declare module 'astro:env/server' {
	export const SANITY_PREVIEW_TOKEN: string | undefined;	
	export const COMMISSIONS_SMTP_PASSWORD: string | undefined;	
	export const COMMISSIONS_SMTP_USER: string | undefined;	
	export const COMMISSIONS_SMTP_HOST: string | undefined;	
	export const COMMISSIONS_SMTP_PORT: string | undefined;	
	export const COMMISSIONS_DISCORD_WEBHOOK: string | undefined;	
	export const COMMISSIONS_EMAIL: string | undefined;	
}