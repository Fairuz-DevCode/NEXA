import React from 'react';
import { AddressContactModalProps } from '../../../../types';

export const AddressContactModal: React.FC<AddressContactModalProps> = ({
  label,
  recipientName,
  phone,
  onLabelChange,
  onRecipientNameChange,
  onPhoneChange,
}) => (
  <div className="space-y-3.5">
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-label font-bold text-gray-700 mb-1">
          Label Alamat
        </label>
        <input
          type="text"
          required
          placeholder="Rumah / Kantor"
          value={label}
          onChange={(e) => onLabelChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-label font-bold text-gray-700 mb-1">
          Nama Penerima
        </label>
        <input
          type="text"
          required
          placeholder="Nama lengkap penerima"
          value={recipientName || ''}
          onChange={(e) => onRecipientNameChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
        />
      </div>
    </div>

    <div>
      <label className="block text-xs font-label font-bold text-gray-700 mb-1">
        Nomor Handphone / WhatsApp
      </label>
      <input
        type="tel"
        required
        placeholder="08xxxxxxxxxx"
        value={phone}
        onChange={(e) => onPhoneChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none"
      />
    </div>
  </div>
);

export default AddressContactModal;
