import { NodeOperationError, NodeConnectionTypes } from 'n8n-workflow';
import type { INodePropertyOptions, INodeType, INodeTypeDescription, PreSendAction } from 'n8n-workflow';

const validateRequest: PreSendAction = async function (request) {
	const operation = this.getNodeParameter('operation') as string;
	if (operation === 'liveAudit') {
		const mode = this.getNodeParameter('auditMode');
		if (!['shopify', 'trust', 'dmarc'].includes(String(mode))) {
			throw new NodeOperationError(this.getNode(), 'Choose a supported record type');
		}
		const domain = String(this.getNodeParameter('domain')).trim().toLowerCase();
		if (domain.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) {
			throw new NodeOperationError(this.getNode(), 'Enter a domain name without a URL path');
		}
		request.body = { ...request.body as object, domain, cached_only: true };
	}
	if (operation === 'getRadar' && !['ecom_radar', 'cyber_grc', 'ria_wealth', 'biotech_radar'].includes(String(this.getNodeParameter('vertical')))) {
		throw new NodeOperationError(this.getNode(), 'Choose a supported Radar feed');
	}
	if (['getRadar', 'riaSearch', 'formDSearch', 'recompetes'].includes(operation)) {
		const limit = this.getNodeParameter('limit') as number;
		if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
			throw new NodeOperationError(this.getNode(), 'Set Limit to an integer from 1 to 100');
		}
	}
	if (operation === 'riaSearch') {
		const query = String(this.getNodeParameter('query')).trim();
		if (!query || query.length > 100) {
			throw new NodeOperationError(this.getNode(), 'Enter a search prefix of 1 to 100 characters');
		}
		request.qs = { ...request.qs, q: query };
	}
	return request;
};

const operations: INodePropertyOptions[] = [
	{
		name: 'Get Feed Freshness',
		value: 'freshness',
		action: 'Read feed update timestamps',
		routing: { request: { method: 'GET', url: '/v1/freshness' } },
	},
	{
		name: 'Get Cached Domain Record',
		value: 'liveAudit',
		action: 'Get a cached domain record',
		routing: {
			send: { preSend: [validateRequest] },
			request: {
				method: 'POST',
				url: '/v1/public/live-audit',
				body: { cached_only: true, domain: '={{$parameter["domain"]}}', mode: '={{$parameter["auditMode"]}}' },
			},
		},
	},
	{
		name: 'Get Authenticated Radar Feed',
		value: 'getRadar',
		action: 'Fetch a pre-enriched radar feed',
		routing: {
			send: { preSend: [validateRequest] },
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
			send: { preSend: [validateRequest] },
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
		action: 'Get indexed operating-company filings',
		routing: {
			send: { preSend: [validateRequest] },
			request: {
				method: 'GET',
				url: '/v1/public/form-d',
				qs: { operating_only: 1, limit: '={{$parameter["limit"]}}' },
			},
		},
	},
	{
		name: 'Get Federal Recompete Records',
		value: 'recompetes',
		action: 'Get indexed federal recompete records',
		routing: {
			send: { preSend: [validateRequest] },
			request: {
				method: 'GET',
				url: '/v1/public/recompetes',
				qs: { limit: '={{$parameter["limit"]}}' },
			},
		},
	},
];

export class Sayod111 implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Sayod 111 Radar',
		name: 'sayod111',
		icon: { light: 'file:sayod111.svg', dark: 'file:sayod111.svg' },
		group: ['transform'],
		version: [1, 2],
		usableAsTool: true,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Read cached company records, SEC filings, federal contracts and Radar feeds',
		defaults: { name: 'Sayod 111 Radar' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'sayod111Api', required: false }],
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
				options: operations,
				displayOptions: { show: { '@version': [1] } },
				default: 'liveAudit',
			},
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { '@version': [2] } },
				options: [
					{ name: 'Company', value: 'company' },
					{ name: 'Feed', value: 'feed' },
					{ name: 'Public Filing', value: 'filing' },
				],
				default: 'feed',
			},
			...[
				{ resource: 'company', values: ['liveAudit'] },
				{ resource: 'feed', values: ['freshness', 'getRadar'] },
				{ resource: 'filing', values: ['riaSearch', 'formDSearch', 'recompetes'] },
			].map(({ resource, values }) => ({
				displayName: 'Operation',
				name: 'operation',
				type: 'options' as const,
				noDataExpression: true,
				displayOptions: { show: { resource: [resource], '@version': [2] } },
				options: operations.filter((option) => values.includes(String(option.value))),
				default: values[0],
			})),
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
			...[1, 2].map((version) => ({
				displayName: 'Limit',
				name: 'limit',
				type: 'number' as const,
				description: 'Max number of results to return',
				default: version === 1 ? 20 : 50,
				typeOptions: { minValue: 1, maxValue: 100, numberPrecision: 0 },
				displayOptions: { show: { '@version': [version], operation: ['getRadar', 'riaSearch', 'formDSearch', 'recompetes'] } },
			})),
		],
	};
}
