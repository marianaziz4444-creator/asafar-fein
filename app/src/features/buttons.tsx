'use client';

import { Check, Heart, Scale } from 'lucide-react';
import { useState } from 'react';
import { button } from '@/components/button';
import { MAX_COMPARED } from '@/domain/compare';
import { count } from './count';
import { useCompared, useFavourites, type Saved } from './lists';

interface Props {
  hotel: Saved;
  className?: string;
}

export function FavouriteButton({ hotel, labelled = false, className = '' }: Props & { labelled?: boolean }) {
  const favourites = useFavourites();
  const on = favourites.has(hotel.slug);

  function add() {
    favourites.add(hotel);
    count('favourite', hotel.slug);
  }

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={labelled ? undefined : `المفضلة: ${hotel.name}`}
      onClick={() => (on ? favourites.remove(hotel.slug) : add())}
      className={`${labelled ? button.toggle : 'grid size-11 cursor-pointer place-items-center rounded-full bg-white text-ink'} ${className}`}
    >
      <Heart aria-hidden size={21} className={on ? `fill-action ${labelled ? 'text-white' : 'text-action'}` : ''} />
      {labelled && (on ? 'في المفضلة' : 'ضيفوه للمفضلة')}
    </button>
  );
}

export function CompareButton({ hotel, className = '' }: Props) {
  const compared = useCompared();
  const [full, setFull] = useState(false);
  const on = compared.has(hotel.slug);
  const Icon = on ? Check : Scale;

  function toggle() {
    if (on) compared.remove(hotel.slug);
    else if (compared.list.length < MAX_COMPARED) {
      compared.add(hotel);
      count('compare_add', hotel.slug);
    }
    setFull(!on && compared.list.length >= MAX_COMPARED);
  }

  return (
    <div className={className}>
      <button type="button" aria-pressed={on} onClick={toggle} className={button.toggle}>
        <Icon aria-hidden size={19} />
        {on ? 'في المقارنة' : 'قارنوه'}
        <span className="sr-only">{hotel.name}</span>
      </button>
      <p role="status" className="text-[15px] text-error">
        {full && compared.list.length >= MAX_COMPARED && 'المقارنة بتاخد 3 فنادق بس. شيلوا واحد الأول.'}
      </p>
    </div>
  );
}
