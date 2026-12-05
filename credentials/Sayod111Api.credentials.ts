import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, Icon, INodeProperties } from 'n8n-workflow';

export class Sayod111Api implements ICredentialType {
	name = 'sayod111Api';
	icon: Icon = { light: 'file:../nodes/Sayod111/sayod111.svg', dark: 'file:../nodes/Sayod111/sayod111.svg' };
	displayName = 'Sayod 111 Radar API';
	documentationUrl = 'https://github.com/sayod111/n8n-nodes-sayod111#credentials';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Use an existing SAYOD 111 direct API key issued for your plan. Marketplace credentials are scoped to their own platforms.',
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
			baseURL: 'https://api.sayod111.com',
			url: '/v1/me',
			method: 'GET',
		},
	};
}
