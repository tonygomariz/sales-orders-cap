using SalesService as service from '../../srv/service';

annotate service.SalesOrders with @(

    UI.HeaderInfo : {
        $Type          : 'UI.HeaderInfoType',
        TypeName       : 'Sales Order',
        TypeNamePlural : 'Sales Orders',
        Title          : { $Type : 'UI.DataField', Value : ID },
    },

    UI.LineItem : [
        { $Type : 'UI.DataField', Label : 'Order ID',     Value : ID           },
        { $Type : 'UI.DataField', Label : 'Customer',     Value : customer     },
        { $Type : 'UI.DataField', Label : 'Quantity',     Value : quantity     },
        { $Type : 'UI.DataField', Label : 'Status',       Value : status       },
        { $Type : 'UI.DataField', Label : 'External SO',  Value : externalSoId },
        { $Type : 'UI.DataField', Label : 'Sales Org',    Value : salesOrg     },
    ],

    UI.SelectionFields : [ customer, status ],

    UI.FieldGroup #GeneratedGroup : {
        $Type : 'UI.FieldGroupType',
        Data  : [
            { $Type : 'UI.DataField', Label : 'Customer',     Value : customer     },
            { $Type : 'UI.DataField', Label : 'Quantity',     Value : quantity     },
            { $Type : 'UI.DataField', Label : 'Doc Type',     Value : docType      },
            { $Type : 'UI.DataField', Label : 'Sales Org',    Value : salesOrg     },
            { $Type : 'UI.DataField', Label : 'Dist Channel', Value : distChannel  },
            { $Type : 'UI.DataField', Label : 'Division',     Value : division     },
            { $Type : 'UI.DataField', Label : 'Status',       Value : status       },
            { $Type : 'UI.DataField', Label : 'External SO',  Value : externalSoId },
        ],
    },

    UI.Facets : [
        {
            $Type  : 'UI.ReferenceFacet',
            ID     : 'GeneralInformation',
            Label  : 'General Information',
            Target : '@UI.FieldGroup#GeneratedGroup',
        },
    ],
);

annotate service.SalesOrders.attachments with @(
    UI.LineItem : [
        { Value: content   },
        { Value: createdAt },
        { Value: createdBy },
        { Value: note      }
    ]
);