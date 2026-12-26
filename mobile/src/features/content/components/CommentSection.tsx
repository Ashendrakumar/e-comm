import { useState } from 'react';
import { api } from '@/api/endpoints';
import { AppText, Button, Card, FormError, Notice, Section, TextField } from '@/components/common';
import { usePages } from '@/hooks/useData';
import { useForm } from '@/hooks/useForm';
import { usePersonFields } from '@/hooks/usePersonFields';
import { useTheme } from '@/theme';
import { day, plural } from '@/utils/format';
import { rules } from '@/utils/validation';

export function CommentSection({ slug, open }: { slug: string; open: boolean }) {
  const { c } = useTheme();
  const list = usePages(slug, (page) => api.comments(slug, page));
  const form = useForm();
  const who = usePersonFields(form.err);
  const [content, setContent] = useState('');
  const [writing, setWriting] = useState(false);
  const [done, setDone] = useState('');
  return (
    <Section inset={false} title={list.count ? plural(list.count, 'comment') : 'Comments'}>
      {list.items.map((x) => (
        <Card key={x.id} style={{ gap: 4 }}>
          <AppText v="strong">{x.name}</AppText>
          <AppText color={c.soft}>{x.content}</AppText>
          <AppText v="small" color={c.faint}>
            {day(x.created_at)}
          </AppText>
        </Card>
      ))}
      {list.more && list.items.length > 0 && <Button tone="soft" title="Show more" onPress={list.next} />}
      {!open ? (
        <AppText color={c.faint}>Comments are closed.</AppText>
      ) : done ? (
        <Notice icon="ti-circle-check">{done}</Notice>
      ) : !writing ? (
        <Button tone="soft" icon="ti-pencil" title="Write a comment" onPress={() => setWriting(true)} />
      ) : (
        <>
          <TextField
            label="Comment"
            multiline
            maxLength={2000}
            value={content}
            onChangeText={setContent}
            error={form.err('content')}
            hint="At least 10 characters"
          />
          {who.inputs}
          <FormError text={form.message} />
          <Button
            title="Post comment"
            busy={form.busy}
            onPress={() =>
              form.run(
                async () => {
                  setDone((await api.addComment(slug, { ...who.body, content: content.trim() })).detail);
                },
                { content: rules.message(content), ...who.problems },
              )
            }
          />
        </>
      )}
    </Section>
  );
}
