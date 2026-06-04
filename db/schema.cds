using { managed } from '@sap/cds/common';
using { Attachments } from '@cap-js/attachments';

namespace my.salesorder;

entity SalesOrders : managed {
  key ID        : Integer    @Core.Computed;
  customer      : String(10) @mandatory;
  quantity      : Integer    @mandatory;
  docType       : String(4)  default 'OR';
  salesOrg      : String(4)  default '1710';
  distChannel   : String(2)  default '10';
  division      : String(2)  default '00';
  status        : String(20) default 'DRAFT';
  externalSoId  : String(10);
  attachments   : Composition of many Attachments;
}