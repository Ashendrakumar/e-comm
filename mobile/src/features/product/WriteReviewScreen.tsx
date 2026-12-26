import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api/endpoints';
import {
  AppText,
  Button,
  EmptyState,
  FormError,
  IconButton,
  Notice,
  SampleNotice,
  ScreenLayout,
  TextField,
} from '@/components/common';
import { useForm } from '@/hooks/useForm';
import { usePersonFields } from '@/hooks/usePersonFields';
import { ScreenProps, useAppNavigation } from '@/navigation/routes';
import { useTheme } from '@/theme';
import { rules } from '@/utils/validation';

const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export function WriteReviewScreen({ route }: ScreenProps<'WriteReview'>) {
  const { slug, name } = route.params;
  const { c } = useTheme();
  const nav = useAppNavigation();
  const form = useForm();
  const who = usePersonFields(form.err);
  const [stars, setStars] = useState(0);
  const [f, set] = useState({ title: '', content: '', pros: '', cons: '' });
  const [done, setDone] = useState('');
  if (done)
    return (
      <ScreenLayout title="Write a review">
        <EmptyState
          icon="ti-circle-check"
          title="Review received"
          note={done}
          action="Back to product"
          onAction={() => nav.goBack()}
        />
        <SampleNotice>This is the sample store, so the review was not published anywhere.</SampleNotice>
      </ScreenLayout>
    );
  return (
    <ScreenLayout
      title="Write a review"
      footer={
        <Button
          style={{ flex: 1 }}
          title="Submit review"
          busy={form.busy}
          onPress={() =>
            form.run(
              async () => setDone((await api.addReview(slug, { ...who.body, ...f, rating: stars })).detail),
              { rating: !stars && 'Choose a rating.', content: rules.message(f.content), ...who.problems },
            )
          }
        />
      }
    >
      <AppText v="heading">{name}</AppText>
      <View style={{ gap: 6 }}>
        <AppText v="label" color={c.soft}>
          Your rating
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <IconButton
              key={i}
              icon="ti-star"
              label={`${i} stars`}
              color={i <= stars ? c.star : c.starEmpty}
              fill={i <= stars ? c.star : undefined}
              onPress={() => setStars(i)}
            />
          ))}
          <AppText v="label" style={{ marginLeft: 6 }}>
            {RATING_WORDS[stars]}
          </AppText>
        </View>
        {!!form.err('rating') && (
          <AppText v="small" color={c.bad}>
            {form.err('rating')}
          </AppText>
        )}
      </View>
      <TextField
        label="Headline (optional)"
        value={f.title}
        maxLength={200}
        onChangeText={(title) => set({ ...f, title })}
        error={form.err('title')}
      />
      <TextField
        label="Your review"
        multiline
        value={f.content}
        maxLength={2000}
        onChangeText={(content) => set({ ...f, content })}
        error={form.err('content')}
        hint="At least 10 characters"
      />
      <TextField
        label="What you liked (optional)"
        value={f.pros}
        maxLength={1000}
        onChangeText={(pros) => set({ ...f, pros })}
        error={form.err('pros')}
      />
      <TextField
        label="What could be better (optional)"
        value={f.cons}
        maxLength={1000}
        onChangeText={(cons) => set({ ...f, cons })}
        error={form.err('cons')}
      />
      {who.inputs}
      <FormError text={form.message} />
      <Notice>Staff check each review before it appears.</Notice>
    </ScreenLayout>
  );
}
