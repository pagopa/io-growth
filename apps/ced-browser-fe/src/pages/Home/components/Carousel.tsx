import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Stack } from '@mui/material';
import { ChevronLeftRounded, ChevronRightRounded } from '@mui/icons-material';
import { PartnerCard } from './PartnerCard';
import { CarouselContainer, ScrollArea, SlideBox, StyledDots } from './styled';
import { PartnerCardProps } from './types';

type CarouselProps = {
  list: Array<PartnerCardProps>;
};

export const Carousel = ({ list }: CarouselProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const currentExtendedIndexRef = useRef(0);

  const scrollToExtendedIndex = useCallback(
    (index: number, behavior: ScrollBehavior) => {
      const container = containerRef.current;
      if (!container) return;

      const boundedIndex = Math.max(0, Math.min(index, list.length - 1));
      const target = container.children[boundedIndex] as
        | HTMLElement
        | undefined;
      if (!target) return;

      // Scroll the container directly instead of scrollIntoView: the latter
      // walks up to the ancestors and moves the document's sequential focus
      // navigation starting point onto the slide, which breaks tab order.
      const delta =
        target.getBoundingClientRect().left -
        container.getBoundingClientRect().left;

      container.scrollTo({
        left:
          container.scrollLeft +
          delta -
          (container.clientWidth - target.clientWidth) / 2,
        behavior,
      });
    },
    [list.length],
  );

  useEffect(() => {
    scrollToExtendedIndex(0, 'auto');
    currentExtendedIndexRef.current = 0;
  }, [scrollToExtendedIndex]);

  useEffect(() => {
    const urls = Array.from(
      new Set(list.flatMap((item) => [item.imageUrl, item.logoUrl])),
    );

    urls.forEach((url) => {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = url;
    });
  }, [list]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const slides = Array.from(container.children) as HTMLElement[];
      if (!slides.length) return;

      const viewportCenter = container.scrollLeft + container.clientWidth / 2;

      let nearestIdx = 0;
      let minDistance = Number.POSITIVE_INFINITY;

      slides.forEach((slide, idx) => {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        const distance = Math.abs(slideCenter - viewportCenter);

        if (distance < minDistance) {
          minDistance = distance;
          nearestIdx = idx;
        }
      });

      currentExtendedIndexRef.current = nearestIdx;
      setActiveIdx((prev) => (prev === nearestIdx ? prev : nearestIdx));
    };

    container.addEventListener('scroll', handleScroll);
    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [list.length, scrollToExtendedIndex]);

  const onClickDots = useCallback(
    (index: number) => {
      scrollToExtendedIndex(index, 'smooth');
    },
    [scrollToExtendedIndex],
  );

  const onStep = useCallback(
    (direction: 'prev' | 'next') => {
      const current = currentExtendedIndexRef.current;
      const nextIndex =
        direction === 'next'
          ? Math.min(current + 1, list.length - 1)
          : Math.max(current - 1, 0);
      currentExtendedIndexRef.current = nextIndex;
      scrollToExtendedIndex(nextIndex, 'smooth');
    },
    [list.length, scrollToExtendedIndex],
  );

  const handleSlideFocus = useCallback(
    (idx: number) => {
      scrollToExtendedIndex(idx, 'auto');
    },
    [scrollToExtendedIndex],
  );

  if (list.length === 1)
    return (
      <CarouselContainer
        role="region"
        aria-roledescription="carousel"
        aria-label="Carosello partner in primo piano"
      >
        <PartnerCard
          {...list[0]}
          accessibilityLabel={`${list[0].title}, 1 su 1`}
        />
      </CarouselContainer>
    );

  return (
    <CarouselContainer
      role="region"
      aria-roledescription="carousel"
      aria-label="Carosello partner in primo piano"
    >
      <ScrollArea ref={containerRef}>
        {list.map((item, idx) => (
          <SlideBox
            key={`${item.title}-${idx}`}
            onFocus={() => handleSlideFocus(idx)}
          >
            <PartnerCard
              {...item}
              accessibilityLabel={`${item.title}, ${idx + 1} su ${list.length}`}
            />
          </SlideBox>
        ))}
      </ScrollArea>

      <Stack
        direction="row"
        justifyContent="space-between"
        mt={0.5}
        alignItems="center"
      >
        <Button
          onClick={() => onStep('prev')}
          sx={{ minWidth: 0, p: 0.5 }}
          aria-label="Elemento precedente del carosello"
          disabled={activeIdx === 0}
        >
          <ChevronLeftRounded />
        </Button>

        <Stack
          direction="row"
          alignItems="center"
          spacing={0.5}
          role="group"
          aria-label="Indicatori di pagina del carosello"
        >
          {list.map((_, idx) => (
            <StyledDots
              key={idx}
              type="button"
              onClick={() => onClickDots(idx)}
              className={activeIdx === idx ? 'active' : 'inactive'}
              aria-label={`Indicatore ${idx + 1} di ${list.length}${activeIdx === idx ? ', selezionato' : ''}`}
            />
          ))}
        </Stack>

        <Button
          onClick={() => onStep('next')}
          sx={{ minWidth: 0, p: 0.5 }}
          aria-label="Elemento successivo del carosello"
          disabled={activeIdx === list.length - 1}
        >
          <ChevronRightRounded />
        </Button>
      </Stack>
    </CarouselContainer>
  );
};
