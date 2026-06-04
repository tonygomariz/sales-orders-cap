using { my.salesorder as my } from '../db/schema';

@path: '/salesservice'
service SalesService {

  @odata.draft.enabled
  entity SalesOrders as projection on my.SalesOrders actions {
    action submitToBackend() returns SalesOrders;
  };

}