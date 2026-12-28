// Site settings, Commissions: open or closed, a note (content-editing-site-settings AC-2, AC-3, AC-6), and the
// picture at the top of the page (docs/specs/commissions-picture.md).
import { defineField, defineType } from 'sanity';
import { noteMessage, STARTING_VALUES, topPictureMessage } from '../../lib/site-settings';
import { settingsText, withKeys } from './settingsField';

export default defineType({
  name: 'commissionSettings',
  title: 'Commissions',
  type: 'document',
  initialValue: withKeys(STARTING_VALUES.commissionSettings),
  fields: [
    defineField({
      name: 'status',
      type: 'string',
      ...settingsText('commissionSettings', 'status'),
      options: { list: [{ title: 'Open', value: 'open' }, { title: 'Closed', value: 'closed' }], layout: 'radio', direction: 'horizontal' },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'note',
      type: 'string',
      ...settingsText('commissionSettings', 'note'),
      validation: (Rule) => Rule.custom(noteMessage),
    }),
    defineField({
      name: 'topPicture',
      type: 'image',
      ...settingsText('commissionSettings', 'topPicture'),
      validation: (Rule) => Rule.custom(topPictureMessage),
      fields: [defineField({ name: 'alt', type: 'text', rows: 6, ...settingsText('commissionSettings', 'topPictureWords') })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Commissions' }) },
});
