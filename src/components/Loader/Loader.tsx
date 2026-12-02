import React from 'react';
import RegionalLoader from '#web-components/components/Loader2';

interface LoaderProps {
  className?: string;
  show?: boolean;
  description?: string;
  'data-xpath'?: string;
}

export default function Loader({
  className, show, 'data-xpath': dataXPath = 'component-loader', description,
}: Readonly<LoaderProps>) {
  return (
    <RegionalLoader
      show={show}
      className={className}
      data-xpath={dataXPath}
      description={description}
    />
  );
}
