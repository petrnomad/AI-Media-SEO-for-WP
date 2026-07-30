'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { addIdea, addSignup, getIdea } from '@/lib/store';

function clean(value, max) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max);
}

export async function createIdeaAction(_prevState, formData) {
  // Honeypot – vyplní ho jen bot.
  if (clean(formData.get('website'), 10)) {
    return { error: null };
  }

  const title = clean(formData.get('title'), 120);
  const body = clean(formData.get('body'), 4000);
  const author = clean(formData.get('author'), 60);

  if (title.length < 3) {
    return { error: 'Název nápadu musí mít aspoň 3 znaky.' };
  }

  const idea = await addIdea({ title, body, author });
  revalidatePath('/');
  redirect(`/napad/${idea.id}`);
}

export async function createSignupAction(_prevState, formData) {
  if (clean(formData.get('website'), 10)) {
    return { ok: true, error: null };
  }

  const ideaId = clean(formData.get('ideaId'), 64);
  const name = clean(formData.get('name'), 60);
  const contact = clean(formData.get('contact'), 120);
  const note = clean(formData.get('note'), 500);

  if (name.length < 2) {
    return { error: 'Napiš prosím jméno (aspoň 2 znaky).' };
  }

  const idea = await getIdea(ideaId);
  if (!idea) {
    return { error: 'Tenhle nápad už neexistuje.' };
  }

  await addSignup({ ideaId, name, contact, note });
  revalidatePath('/');
  revalidatePath(`/napad/${ideaId}`);
  return { ok: true, error: null };
}
