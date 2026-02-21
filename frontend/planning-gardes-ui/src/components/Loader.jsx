import React from 'react';
import './Loader.css';

function Loader() {
    return (
        <div className="loader-container">
            <div className="loader-wrapper">
                <div className="loader-circle"></div>
                <div className="loader-circle-inner"></div>
            </div>
            <p className="loader-text">Chargement en cours...</p>
        </div>
    );
}
export default Loader;