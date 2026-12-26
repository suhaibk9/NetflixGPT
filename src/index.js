import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import Clarity from '@microsoft/clarity';
import './index.css';
import App from './App';
import appStore from './utils/appStore';

if (process.env.REACT_APP_CLARITY_KEY) {
  Clarity.init(process.env.REACT_APP_CLARITY_KEY);
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={appStore}>
      <App />
    </Provider>
  </React.StrictMode>
);
