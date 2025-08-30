// import React, { useReducer } from 'react';
// import ReactDOM from 'react-dom/client';
// import App from './App.jsx';
// import './index.css';
// import { HashRouter as Router } from 'react-router-dom';
// import { chatReducer, initialState } from './store/stateManagement.js';

// function Root() {
//     const [state, dispatch] = useReducer(chatReducer, initialState);
//     return (
//         <React.StrictMode>
//             <Router>
//                 <App state={state} dispatch={dispatch} />
//             </Router>
//         </React.StrictMode>
//     );
// }

// ReactDOM.createRoot(document.getElementById('root')).render(<Root />);

// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import App from './App.jsx';
// import './index.css';
// import { HashRouter as Router } from 'react-router-dom';

// function Root() {
//     return (
//         <React.StrictMode>
//             <Router>
//                 <App/>
//             </Router>
//         </React.StrictMode>
//     );
// }

// ReactDOM.createRoot(document.getElementById('root')).render(<Root />);

import React, { useReducer } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { HashRouter as Router } from 'react-router-dom';
import { chatReducer, initialState } from './store/stateManagement.js';

function Root() {
    const [state, dispatch] = useReducer(chatReducer, initialState);
    return (
        <React.StrictMode>
            <Router>
                <App state={state} dispatch={dispatch} />
            </Router>
        </React.StrictMode>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);