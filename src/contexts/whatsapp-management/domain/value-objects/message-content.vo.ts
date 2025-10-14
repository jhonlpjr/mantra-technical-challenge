import { PhoneNumber } from '../../../../shared/value-objects/phone-number.vo';

export class MessageContent {
  private constructor(
    public readonly type: 'text' | 'template' | 'media',
    public readonly data: any
  ) {}

  static createText(text: string): MessageContent {
    if (!text || text.trim().length === 0) {
      throw new Error('Message text cannot be empty');
    }
    
    if (text.length > 4096) {
      throw new Error('Message text cannot exceed 4096 characters');
    }

    return new MessageContent('text', { text: text.trim() });
  }

  static createTemplate(
    templateName: string,
    language: string,
    components?: any[]
  ): MessageContent {
    if (!templateName || !language) {
      throw new Error('Template name and language are required');
    }

    return new MessageContent('template', {
      name: templateName,
      language: { code: language },
      components: components || []
    });
  }

  getText(): string {
    if (this.type !== 'text') {
      throw new Error('Not a text message');
    }
    return this.data.text;
  }

  getTemplateData(): { name: string; language: { code: string }; components: any[] } {
    if (this.type !== 'template') {
      throw new Error('Not a template message');
    }
    return this.data;
  }
}