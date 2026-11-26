import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class Sayod111Api implements ICredentialType {
	name = 'sayod111Api';
	displayName = 'Sayod 111 Radar API';
	documentationUrl = 'https://sayod111-radar.pages.dev/docs.html';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key (dp_live_...)',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Obtain your API key from https://sayod111-radar.pages.dev/#pricing',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://sayod111-radar-api.sayodyalawi.workers.dev',
			url: '/v1/me',
			method: 'GET',
		},
	};
}
