import { ReactNode } from 'react';
import { ErrorState } from './EmptyState';
import { LoadingRows } from './Skeleton';

/** Holds a screen until its data is in, or offers a retry. */
export function AsyncView<X>({
  from,
  children,
  skeleton,
}: {
  from: { data?: X; error?: string; reload: () => void };
  children: (data: X) => ReactNode;
  skeleton?: ReactNode;
}) {
  if (from.data !== undefined) return <>{children(from.data)}</>;
  return from.error ? (
    <ErrorState text={from.error} retry={from.reload} />
  ) : (
    <>{skeleton ?? <LoadingRows />}</>
  );
}
