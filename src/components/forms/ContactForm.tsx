"use client";

import type { FormEvent } from "react";
import { useToast } from "@/components/ui/Toast";
import { useFormValidation } from "@/hooks/useFormValidation";

export function ContactForm() {
  const toast = useToast();
  const { validate, formProps } = useFormValidation();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validate(form)) return toast("Please Fix The Highlighted Fields.");
    form.reset();
    toast("Thank You! Our Team Will Contact You Shortly.");
  }

  return (
    <form className="dw-form" id="ctForm" noValidate onSubmit={onSubmit} {...formProps}>
      <h2>Send An Enquiry</h2>
      <p style={{ color: "var(--muted)", fontSize: "13.5px", marginBottom: "18px" }}>
        Tell Us About Your Trip Or Question And We Will Call You Back.
      </p>
      <div className="grid2">
        <div className="fld" data-rule="req"><label htmlFor="cname">Full Name <em>*</em></label><input type="text" id="cname" name="name" placeholder="Enter Your Full Name" /><div className="err">Please Enter Your Full Name.</div></div>
        <div className="fld" data-rule="req mobile"><label htmlFor="cmobile">Mobile Number <em>*</em></label><input type="tel" id="cmobile" name="mobile" placeholder="Enter 10-Digit Mobile Number" /><div className="err">Enter A Valid 10-Digit Mobile Number.</div></div>
        <div className="fld" data-rule="email"><label htmlFor="cemail">Email <span className="opt">(Optional)</span></label><input type="email" id="cemail" name="email" placeholder="Enter Your Email Address" /><div className="err">Enter A Valid Email Address.</div></div>
        <div className="fld" data-rule="req">
          <label htmlFor="csub">Enquiry About <em>*</em></label>
          <select id="csub" name="subject" defaultValue="">
            <option value="">Select A Topic</option>
            <option>Car Rental</option><option>Bus / Group Travel</option><option>Hotel Guest Trip</option>
            <option>Airport Pickup &amp; Drop</option><option>Driver Job</option><option>Other</option>
          </select>
          <div className="err">Please Select A Topic.</div>
        </div>
        <div className="fld full" data-rule="req"><label htmlFor="cmsg">Message <em>*</em></label><textarea id="cmsg" name="message" placeholder="Travel Date, Pickup Location, Number Of People Or Any Question" /><div className="err">Please Write Your Message.</div></div>
      </div>
      <button className="btn block" type="submit" style={{ marginTop: "14px" }}>Send Enquiry</button>
    </form>
  );
}
