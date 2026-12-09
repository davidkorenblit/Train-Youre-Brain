    elif isinstance(operator, ExistenceOperator):
        clauses.extend(
            _handle_existence_operator(
                attribute=attribute,
                operator=operator,
                key=None,
            )
        )

    return clauses


def _handle_fts_field(
    condition: Condition,
) -> List[ClauseElement]:
    conditions = []

    # ------------------------- #
    # field = condition.field
    # key = condition.key
    value = condition.value
    # options = condition.options
    # operator = condition.operator
    attribute: Column = getattr(SpanDBE, "attributes")
    # ------------------------- #

    ts_vector = func.to_tsvector(text("'simple'"), attribute)
    ts_query = func.websearch_to_tsquery(
        text("'simple'"),
        bindparam(None, str(value), type_=Text),
    )

    conditions.append(ts_vector.op("@@")(ts_query))

    # ------------------------- #
    # field = condition.field
    # key = condition.key
    value = condition.value
    # options = condition.options
    # operator = condition.operator
    attribute: Column = getattr(SpanDBE, "events")
    # ------------------------- #

    ts_vector = func.to_tsvector(text("'simple'"), attribute)
    ts_query = func.websearch_to_tsquery(
        text("'simple'"),
        bindparam(None, str(value), type_=Text),
    )

    conditions.append(ts_vector.op("@@")(ts_query))

    return [or_(*conditions)]


# COMBINE / FILTER


def combine(
    operator: LogicalOperator,
    clauses: List[ClauseElement],
) -> ClauseElement:
    if operator == LogicalOperator.AND:
