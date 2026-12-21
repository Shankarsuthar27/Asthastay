import { Dialog } from './shared'
import { sources, types } from './leads'

function Field({ label, name, options, ...props }) {
  return (
    <label className="a-label">
      {label}
      {props.required ? ' *' : ''}
      {options ? (
        <select name={name} className="a-input" {...props}>
          {options.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      ) : (
        <input className="a-input" name={name} maxLength={200} {...props} />
      )}
    </label>
  )
}

export default function AddLeadModal({ close, add, busy }) {
  return (
    <Dialog label="Add Lead" close={close}>
      <form
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          add(Object.fromEntries(new FormData(e.currentTarget)))
        }}
      >
        <Field label="Hotel Name" name="hotelName" required pattern={String.raw`.*\S.*`} autoFocus />
        <Field label="Contact Name" name="contactName" required pattern={String.raw`.*\S.*`} />
        <Field
          label="Phone"
          name="phone"
          required
          type="tel"
          placeholder="+91 98765 43210"
          pattern={String.raw`\+?(?:[ \(\)\-]*[0-9]){7,15}[ \(\)\-]*`}
          title="Enter 7 to 15 digits with an optional country code."
        />
        <Field label="Room Count" name="roomCount" required type="number" min="1" step="1" />
        <Field label="Email" name="email" type="email" pattern={String.raw`.+@.+\..+`} />
        <Field label="Lead Source" name="source" options={sources} defaultValue="Phone" />
        <Field label="City" name="city" />
        <Field label="State" name="state" />
        <Field label="Property Type" name="propertyType" options={types} />
        <Field label="Current PMS" name="currentSystem" placeholder="Excel, manual register…" />
        <label className="a-label sm:col-span-2">
          Requirements
          <textarea className="a-input" name="message" maxLength={2000} rows="3" />
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button className="a-btn" type="button" onClick={close}>
            Cancel
          </button>
          <button disabled={busy} className="a-btn a-primary">
            Add Lead
          </button>
        </div>
      </form>
    </Dialog>
  )
}
