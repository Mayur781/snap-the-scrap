import React from 'react';

const Spinner = ({ fullPage = false }) => {
  const spinnerElement = (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div className="w-12 h-12 border-4 border-primary-light border-t-primary rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium text-sm">Processing scrap...</p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-[#F9FBF9] z-50 flex items-center justify-center">
        {spinnerElement}
      </div>
    );
  }

  return <div className="p-8 flex justify-center">{spinnerElement}</div>;
};

export default Spinner;
