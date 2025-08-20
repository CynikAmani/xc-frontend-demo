import React from 'react';

const FeatureSuspendedNotice = () => (
  <div className="--bg-themed rounded-xl shadow-sm px-4 py-6 max-w-2xl mx-auto mt-6">
    <div className="text-center">
      <i className="bi bi-exclamation-triangle-fill text-orange-700 text-4xl mb-3 d-block"></i>
      <h5 className="text-lg font-semibold mb-2 text-orange-700">Feature Temporarily Suspended</h5>
      <p className="--bg-themed mb-3">
        This feature has been temporarily suspended for use by our general audience.
        Only selected users are able to use it at the moment. Please check again later.
        Thank you for your interest in giving us your views.
      </p>
      <p className="text-sm --bg-themed">Regards, <span className="font-semibold">XanderCreditors</span></p>
    </div>
  </div>
);

export default FeatureSuspendedNotice;
