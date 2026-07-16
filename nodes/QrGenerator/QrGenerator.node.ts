import { 
	IExecuteFunctions, 
	INodeExecutionData, 
	INodeType, 
	INodeTypeDescription 
} from 'n8n-workflow';
import * as QRCode from 'qrcode';

export class QrGenerator implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'QR Generator',
		name: 'qrGenerator',
		icon: 'fa:qrcode',
		group: ['transform'],
		version: 1,
		description: 'Generates a QR Code from a string.',
		defaults: {
			name: 'QR Generator',
		},
		inputs: ['main'],
		outputs: ['main'],
		properties: [
			{
				displayName: 'Text to Encode',
				name: 'textToEncode',
				type: 'string',
				default: '',
				placeholder: 'https://example.com or secret message',
				required: true,
				description: 'The text or URL you want to turn into a QR code',
			},
			{
				displayName: 'Put Output in Field',
				name: 'binaryPropertyName',
				type: 'string',
				default: 'data',
				required: true,
				description: 'Name of the binary property where the QR image will be saved',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const text = this.getNodeParameter('textToEncode', i) as string;
				const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;

				// Generate the QR Code as a Buffer (PNG)
				const qrBuffer = await QRCode.toBuffer(text, { type: 'png', width: 300 });

				// Prepare the binary data for n8n
				const binaryData = await this.helpers.prepareBinaryData(qrBuffer, 'qrcode.png', 'image/png');

				const item: INodeExecutionData = {
					json: { ...items[i].json, textEncoded: text },
					binary: {
						[binaryPropertyName]: binaryData,
					},
				};

				returnData.push(item);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: error.message } });
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}