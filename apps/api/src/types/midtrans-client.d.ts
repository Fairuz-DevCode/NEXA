declare module 'midtrans-client' {
  const midtransClient: {
    Snap: new (options: Record<string, unknown>) => any;
    CoreApi: new (options: Record<string, unknown>) => any;
  };

  export default midtransClient;
}
