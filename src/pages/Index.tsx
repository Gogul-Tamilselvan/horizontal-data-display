
import React from 'react';
import TableCreator from '@/components/TableCreator';

const Index = () => {
  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">Dynamic Table Creator</h1>
      <div className="max-w-4xl mx-auto">
        <TableCreator />
      </div>
    </div>
  );
};

export default Index;
