import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class Sayod111 implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Sayod 111 Radar',
		name: 'sayod111',
		icon: 'file:sayod111.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Query Sayod 111 Commercial Intelligence Radar APIs (Shopify/Klaviyo, Cyber/GRC, SEC RIAs, Biotech/FDA, SEC Form D, Federal Recompetes)',
		defaults: { name: 'Sayod 111 Radar' },
		inputs: ['main'] as INodeTypeDescription['inputs'],
		outputs: ['main'] as INodeTypeDescription['outputs'],
		credentials: [{ name: 'sayod111Api', required: true }],
		requestDefaults: {
			baseURL: 'https://api.sayod111.com',
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
		},
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Feed Freshness',
						value: 'freshness',
						action: 'Read feed update timestamps',
						routing: { request: { method: 'GET', url: '/v1/freshness' } },
					},
					{
						name: 'Live Domain Audit (Shopify / Trust / DMARC)',
						value: 'liveAudit',
						action: 'Audit a domain live',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/public/live-audit',
								body: { cached_only: true, domain: '={{$parameter["domain"]}}', mode: '={{$parameter["auditMode"]}}' },
							},
						},
					},
					{
						name: 'Get Pre-Enriched Radar Feed',
						value: 'getRadar',
						action: 'Fetch a pre-enriched radar feed',
						routing: {
							request: {
								method: 'GET',
								url: '=/v1/radar/{{$parameter["vertical"]}}',
								qs: { limit: '={{$parameter["limit"]}}', delta_only: '={{$parameter["deltaOnly"] ? 1 : 0}}' },
							},
						},
					},
					{
						name: 'Search SEC Form ADV RIAs',
						value: 'riaSearch',
						action: 'Search indexed SEC Form ADV RIAs',
						routing: {
							request: {
								method: 'GET',
								url: '/v1/public/ria-search',
								qs: { q: '={{$parameter["query"]}}', limit: '={{$parameter["limit"]}}' },
							},
						},
					},
					{
						name: 'Get SEC Form D Startup Filings',
						value: 'formDSearch',
						action: 'Fetch daily SEC Form D operating startups',
						routing: {
							request: {
								method: 'GET',
								url: '/v1/public/form-d',
								qs: { operating_only: 1, limit: '={{$parameter["limit"]}}' },
							},
						},
					},
					{
						name: 'Get Expiring Federal Recompetes',
						value: 'recompetes',
						action: 'Fetch expiring US federal contracts',
						routing: {
							request: {
								method: 'GET',
								url: '/v1/public/recompetes',
								qs: { limit: '={{$parameter["limit"]}}' },
							},
						},
					},
				],
				default: 'liveAudit',
			},
			{
				displayName: 'Domain',
				name: 'domain',
				type: 'string',
				default: 'coros.com',
				displayOptions: { show: { operation: ['liveAudit'] } },
			},
			{
				displayName: 'Audit Mode',
				name: 'auditMode',
				type: 'options',
				options: [
					{ name: 'Shopify & Klaviyo', value: 'shopify' },
					{ name: 'SaaS Trust Center', value: 'trust' },
					{ name: 'DMARC & Email Security', value: 'dmarc' },
				],
				default: 'shopify',
				displayOptions: { show: { operation: ['liveAudit'] } },
			},
			{
				displayName: 'Radar Vertical',
				name: 'vertical',
				type: 'options',
				options: [
					{ name: 'E-Com Growth (Shopify/Klaviyo)', value: 'ecom_radar' },
					{ name: 'Cyber/GRC (Trust Center/DMARC)', value: 'cyber_grc' },
					{ name: 'WealthPulse SEC RIAs', value: 'ria_wealth' },
					{ name: 'Biotech & MedTech Federal', value: 'biotech_radar' },
				],
				default: 'ecom_radar',
				displayOptions: { show: { operation: ['getRadar'] } },
			},
			{
				displayName: 'Search Prefix',
				name: 'query',
				type: 'string',
				default: 'vanguard',
				displayOptions: { show: { operation: ['riaSearch'] } },
			},
			{
				displayName: 'Delta Only (Changed Rows)',
				name: 'deltaOnly',
				type: 'boolean',
				default: false,
				displayOptions: { show: { operation: ['getRadar'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				default: 20,
				displayOptions: { show: { operation: ['getRadar', 'riaSearch', 'formDSearch', 'recompetes'] } },
			},
		],
	};
}
