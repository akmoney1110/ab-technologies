import React,{useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import {createWorkstation} from './workstation';
import './Form2EntranceSimulator.css';
export default function Form2EntranceSimulator(props){const host=useRef(null),controller=useRef(null);useEffect(()=>{controller.current=createWorkstation(host.current);return()=>controller.current.destroy()},[]);useEffect(()=>{controller.current?.update(props)});return createPortal(<div className="fw-exam" ref={host}/>,document.body)}
